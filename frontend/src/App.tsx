
import { useState } from "react";
import "./App.css";
import {
  loginUser,
  setAccessToken,
  hasAccessToken,
  clearAccessToken
} from "./api/client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  Navigate
} from "react-router-dom";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginInput = z.infer<typeof loginSchema>;

// 1. Company logo
function BrandLogo() {
  return <h2>🏢 Dubai Realty CRM</h2>;
}

// 2. Email component
function EmailField({ value, onChange }: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="email"
      placeholder="Email"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
    />
  );
}

// 3. Password component
function PasswordField({ value, onChange }: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="password"
      placeholder="Password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
    />
  );
}

// 4. Login button
function SubmitButton() {
  return <button type="submit">Log in</button>;
}

// 5. Forgot password
function ForgotPasswordLink() {
  return <a href="#forgot-password">Forgot password?</a>;
}

// 6. Login form
function LoginForm() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

async function handleLogin(data: LoginInput) {
  try {
    const response = await loginUser(
      data.email,
      data.password
    );

    console.log("Login response:", response);

setAccessToken(response.access_token);

navigate("/dashboard");

  } catch (error) {
    console.error("Login failed:", error);

    alert("Invalid email or password!");
  }
}

  return (
    <form onSubmit={handleSubmit(handleLogin)}>
     <input
  type="email"
  placeholder="Email"
  {...register("email")}
/>

{errors.email && <p>{errors.email.message}</p>}

      <input
        type="password"
        placeholder="Password"
        {...register("password")}
      />
      {errors.password && <p>{errors.password.message}</p>}

      <SubmitButton />

      <ForgotPasswordLink />
    </form>
  );
}

// 7. Authentication card
function AuthCard() {
  return (
    <div className="login-card">
      <BrandLogo />
      <LoginForm />
    </div>
  );
}

// 8. Main login page
function LoginPage() {
  return (
    <div className="login-page">
      <AuthCard />
    </div>
  );
}
function Dashboard() {
  const navigate = useNavigate();

function handleLogout() {
  clearAccessToken();
  navigate("/login");
}
  return (
    <div className="dashboard-container">
      <aside className="dashboard-sidebar">
        <h2>Dubai Realty</h2>
        <p>PROPERTY MANAGEMENT</p>

        <nav>
          <a href="/dashboard">Dashboard</a>
          <a href="#">Properties</a>
          <a href="#">Leads</a>
          <a href="#">Clients</a>
          <a href="#">Agents</a>
          <a href="#">Reports</a>
          <a href="#">Settings</a>
        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h2>Dashboard Overview</h2>
          <span>Welcome back, Admin</span>
          <button onClick={handleLogout}>
            Logout
          </button>
        </header>

        <section className="dashboard-content">
          <h1>Good morning, Admin</h1>
          <p>Here is what's happening with your business today.</p>

          <div className="stats-grid">
            <div className="stat-card">
              <p>Total Properties</p>
              <h2>248</h2>
            </div>

            <div className="stat-card">
              <p>Active Listings</p>
              <h2>186</h2>
            </div>

            <div className="stat-card">
              <p>Total Leads</p>
              <h2>1,240</h2>
            </div>

            <div className="stat-card">
              <p>Closed Deals</p>
              <h2>86</h2>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
function ProtectedRoute({
  children
}: {
  children: React.ReactNode
}) {
  if (!hasAccessToken()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<LoginPage />}
        />
      </Routes>
    </BrowserRouter>
  );
}