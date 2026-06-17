import { useState } from "react";
import {
  Eye,
  EyeOff,
  HeartPulse,
  Mail,
  ShieldCheck,
  User as UserIcon,
  Stethoscope,
  KeyRound
} from "lucide-react";
import { loginCredentials, passwordStrength } from "./data.js";

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.65-2.323-7.34 0-4.31 2.797-6.6 5.552-6.6 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.07-2.567 1.5-2.567 4.5 0 3.52 3.144 4.78 3.138 4.78z" />
    </svg>
  );
}

export default function AuthScreen({ onLogin, onSignup, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showResetSent, setShowResetSent] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
    role: "patient",
    remember: false
  });
  const [loginError, setLoginError] = useState("");

  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "patient"
  });
  const [signupError, setSignupError] = useState("");

  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const strength = passwordStrength(signupForm.password);

  function handleLogin(event) {
    event.preventDefault();
    const credentials = loginCredentials[loginForm.role];
    if (loginForm.email === credentials.email && loginForm.password === credentials.password) {
      onLogin({ role: loginForm.role, remember: loginForm.remember });
      return;
    }
    setLoginError("Invalid credentials for selected role. Use demo credentials shown below.");
  }

  function handleSignup(event) {
    event.preventDefault();
    if (!signupForm.name.trim() || !signupForm.email.trim() || !signupForm.password) {
      setSignupError("All fields are required.");
      return;
    }
    if (signupForm.password.length < 8) {
      setSignupError("Password must be at least 8 characters.");
      return;
    }
    onSignup({ ...signupForm });
  }

  function handleForgot(event) {
    event.preventDefault();
    if (!forgotEmail.trim()) return;
    setShowResetSent(true);
    setTimeout(() => {
      setShowResetSent(false);
      setForgotMode(false);
      setForgotEmail("");
      setMode("login");
    }, 2500);
  }

  function handleSocialLogin(provider) {
    onLogin({ role: "patient", social: provider, remember: loginForm.remember });
  }

  return (
    <main className="auth-page">
      <div className="ambient-shape shape-one" aria-hidden="true" />
      <div className="ambient-shape shape-two" aria-hidden="true" />

      <section className="auth-shell app-surface fade-in-up">
        <header className="auth-header auth-header-simple">
          <div className="brand-chip pop-in">
            <HeartPulse size={16} />
            <span>Raayetak</span>
          </div>
          <h1>{forgotMode ? "Reset Password" : mode === "login" ? "Login" : "Create Account"}</h1>
          <p>
            {forgotMode
              ? "Enter your email and we'll send reset instructions."
              : mode === "login"
              ? "Sign in to your account to continue."
              : "Sign up to get started with Raayetak."}
          </p>
        </header>

        {forgotMode ? (
          <form className="login-form drop-in" onSubmit={handleForgot}>
            <label>
              Email
              <input
                type="email"
                value={forgotEmail}
                onChange={(event) => setForgotEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
            {showResetSent ? (
              <div className="success-banner">
                Reset link sent to {forgotEmail}. Check your inbox.
              </div>
            ) : null}
            <button className="primary-button" type="submit">
              <Mail size={16} />
              Send Reset Link
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => {
                setForgotMode(false);
                setMode("login");
              }}
            >
              Back to login
            </button>
          </form>
        ) : mode === "login" ? (
          <>
            <form className="login-form drop-in" onSubmit={handleLogin}>
              <div className="role-picker">
                <p className="role-picker-label">Role</p>
                <div className="role-options">
                  <label className={loginForm.role === "patient" ? "role-option active" : "role-option"}>
                    <input
                      type="radio"
                      name="role"
                      value="patient"
                      checked={loginForm.role === "patient"}
                      onChange={(event) => setLoginForm((curr) => ({ ...curr, role: event.target.value }))}
                    />
                    <UserIcon size={14} />
                    <span>Patient</span>
                  </label>
                  <label className={loginForm.role === "doctor" ? "role-option active" : "role-option"}>
                    <input
                      type="radio"
                      name="role"
                      value="doctor"
                      checked={loginForm.role === "doctor"}
                      onChange={(event) => setLoginForm((curr) => ({ ...curr, role: event.target.value }))}
                    />
                    <Stethoscope size={14} />
                    <span>Doctor</span>
                  </label>
                </div>
              </div>
              <label>
                Email
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(event) => setLoginForm((curr) => ({ ...curr, email: event.target.value }))}
                  placeholder="Enter your email"
                  required
                />
              </label>
              <label>
                Password
                <div className="password-input">
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    value={loginForm.password}
                    onChange={(event) => setLoginForm((curr) => ({ ...curr, password: event.target.value }))}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowLoginPassword((v) => !v)}
                    aria-label={showLoginPassword ? "Hide password" : "Show password"}
                  >
                    {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              <div className="auth-row">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={loginForm.remember}
                    onChange={(event) => setLoginForm((curr) => ({ ...curr, remember: event.target.checked }))}
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setForgotMode(true)}
                >
                  Forgot password?
                </button>
              </div>

              {loginError ? <div className="error-banner">{loginError}</div> : null}

              <button className="primary-button" type="submit">
                <ShieldCheck size={16} />
                Sign in
              </button>
            </form>

            <div className="divider">
              <span>or continue with</span>
            </div>

            <div className="social-buttons">
              <button
                type="button"
                className="social-button"
                onClick={() => handleSocialLogin("google")}
              >
                <GoogleIcon />
                <span>Google</span>
              </button>
              <button
                type="button"
                className="social-button"
                onClick={() => handleSocialLogin("apple")}
              >
                <AppleIcon />
                <span>Apple</span>
              </button>
            </div>

            <div className="auth-switch">
              <span>Don't have an account?</span>
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  setMode("signup");
                  setLoginError("");
                }}
              >
                Sign up
              </button>
            </div>

            <section className="credentials-box credentials-box-simple">
              <h3>Demo Credentials</h3>
              <div className="credential-grid">
                <article>
                  <strong>Doctor</strong>
                  <span>{loginCredentials.doctor.email}</span>
                  <span>{loginCredentials.doctor.password}</span>
                </article>
                <article>
                  <strong>Patient</strong>
                  <span>{loginCredentials.patient.email}</span>
                  <span>{loginCredentials.patient.password}</span>
                </article>
              </div>
            </section>
          </>
        ) : (
          <form className="signup-form drop-in" onSubmit={handleSignup}>
            <div className="role-picker">
              <p className="role-picker-label">I am a</p>
              <div className="role-options">
                <label className={signupForm.role === "patient" ? "role-option active" : "role-option"}>
                  <input
                    type="radio"
                    name="signup-role"
                    value="patient"
                    checked={signupForm.role === "patient"}
                    onChange={(event) => setSignupForm((curr) => ({ ...curr, role: event.target.value }))}
                  />
                  <UserIcon size={14} />
                  <span>Patient</span>
                </label>
                <label className={signupForm.role === "doctor" ? "role-option active" : "role-option"}>
                  <input
                    type="radio"
                    name="signup-role"
                    value="doctor"
                    checked={signupForm.role === "doctor"}
                    onChange={(event) => setSignupForm((curr) => ({ ...curr, role: event.target.value }))}
                  />
                  <Stethoscope size={14} />
                  <span>Doctor</span>
                </label>
              </div>
            </div>
            <label>
              Full Name
              <input
                type="text"
                value={signupForm.name}
                onChange={(event) => setSignupForm((curr) => ({ ...curr, name: event.target.value }))}
                placeholder="Your full name"
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={signupForm.email}
                onChange={(event) => setSignupForm((curr) => ({ ...curr, email: event.target.value }))}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Password
              <div className="password-input">
                <input
                  type={showSignupPassword ? "text" : "password"}
                  value={signupForm.password}
                  onChange={(event) => setSignupForm((curr) => ({ ...curr, password: event.target.value }))}
                  placeholder="Create a strong password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowSignupPassword((v) => !v)}
                  aria-label={showSignupPassword ? "Hide password" : "Show password"}
                >
                  {showSignupPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            {signupForm.password ? (
              <div className="strength-meter" aria-label="Password strength">
                <div className="strength-bar">
                  <div
                    className="strength-fill"
                    style={{
                      width: `${(strength.score / 5) * 100}%`,
                      background: strength.color
                    }}
                  />
                </div>
                <div className="strength-label" style={{ color: strength.color }}>
                  <KeyRound size={12} />
                  <span>{strength.label}</span>
                </div>
              </div>
            ) : null}

            {signupError ? <div className="error-banner">{signupError}</div> : null}

            <button className="primary-button" type="submit">
              <ShieldCheck size={16} />
              Create Account
            </button>

            <div className="divider">
              <span>or continue with</span>
            </div>

            <div className="social-buttons">
              <button
                type="button"
                className="social-button"
                onClick={() => handleSocialLogin("google")}
              >
                <GoogleIcon />
                <span>Google</span>
              </button>
              <button
                type="button"
                className="social-button"
                onClick={() => handleSocialLogin("apple")}
              >
                <AppleIcon />
                <span>Apple</span>
              </button>
            </div>

            <div className="auth-switch">
              <span>Already have an account?</span>
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  setMode("login");
                  setSignupError("");
                }}
              >
                Sign in
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
