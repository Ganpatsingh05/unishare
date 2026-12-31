"use client";

import { destination } from "@lib/authDestination";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FcGoogle } from "react-icons/fc";
import { useAuth, useUI } from "@contexts/UniShareContext";
import { Wordmark } from "@components/layout/header/headerKit";
import { DarkModeIcon, LightModeIcon } from "@components/ui/actionIcons";
import {
  ActionArrowRight, ArtGraduationCap, ControlEye, ControlEyeOff,
  ControlLoader, ControlLock, ControlMail, ControlUser,
} from "@components/ui/interfaceIcons";
import { loginWithEmail, registerWithEmail, startGoogleLogin } from "@lib/api/auth";
import CookieConsent from "@components/ui/CookieConsent";
import styles from "./Login.module.css";

function Field({ label, name, icon: Icon, type = "text", ...props }) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const Eye = visible ? ControlEyeOff : ControlEye;
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      <div className={styles.input}>
        <Icon size={19} aria-hidden />
        <input id={name} name={name} type={password && visible ? "text" : type} required {...props} />
        {password && (
          <button type="button" aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onClick={() => setVisible(!visible)}>
            <Eye size={20} aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}

function GenderField() {
  const [gender, setGender] = useState("");
  return (
    <fieldset className={styles.gender} data-value={gender}>
      <legend>Gender (optional)</legend>
      <div className={styles.choices}>
        <span className={styles.avatar} aria-hidden="true">
          <svg className={styles.bow} viewBox="0 0 30 16" fill="currentColor">
            <path d="M13 5 5 .8Q1 -1 1 4v8q0 5 4 3l8-4zM17 5l8-4.2q4-1.8 4 3.2v8q0 5-4 3l-8-4z" />
            <rect x="11.5" y="4" width="7" height="8" rx="2" stroke="var(--paper)" strokeWidth="1.5" />
          </svg>
        </span>
        {["male", "female"].map(value => (
          <button key={value} type="button" aria-pressed={gender === value}
            onClick={() => setGender(gender === value ? "" : value)}>
            {value === "male" ? "Male" : "Female"}
          </button>
        ))}
        {gender && <input type="hidden" name="gender" value={gender} />}
      </div>
    </fieldset>
  );
}

function Login() {
  const router = useRouter();
  const params = useSearchParams();
  const target = destination(params.get("redirect"));
  const { isAuthenticated, login } = useAuth();
  const { darkMode, toggleDarkMode } = useUI();
  const [signup, setSignup] = useState(params.get("mode") === "signup");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [help, setHelp] = useState(false);
  const [email, setEmail] = useState("");
  const ThemeIcon = darkMode ? LightModeIcon : DarkModeIcon;

  useEffect(() => {
    if (isAuthenticated) router.replace(target);
  }, [isAuthenticated, router, target]);

  useEffect(() => {
    const resume = () => setPending("");
    window.addEventListener("pageshow", resume);
    return () => window.removeEventListener("pageshow", resume);
  }, []);

  function switchMode() {
    setSignup(!signup);
    setError("");
    setNotice("");
    setHelp(false);
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setNotice("");
    if (signup) {
      if (!fields.firstName.trim() || !fields.lastName.trim()) return setError("Enter your first and last name.");
      if (!/[A-Z]/.test(fields.password) || !/[a-z]/.test(fields.password) ||
          !/[0-9]/.test(fields.password) || !/[!@#$%^&*(),.?":{}|<>]/.test(fields.password)) {
        return setError("Include uppercase and lowercase letters, a number and a symbol such as ! or @.");
      }
      if (fields.password !== fields.confirmPassword) return setError("Your passwords don’t match.");
    }

    setPending("email");
    try {
      const result = signup
        ? await registerWithEmail({ ...fields, email: email.trim() })
        : await loginWithEmail(email.trim(), fields.password);
      if (!result.success) {
        setError(/fetch failed|failed to fetch|backend not available/i.test(result.message)
          ? "We couldn’t reach UniShare. Please try again shortly."
          : result.message || "Please try again.");
      } else if (result.user) {
        login(result.user);
      } else if (signup) {
        switchMode();
        setNotice("Your account is ready. Sign in to continue.");
      } else {
        setError("We couldn’t start your session. Please try again.");
      }
    } catch {
      setError("We couldn’t reach UniShare. Please try again shortly.");
    } finally {
      setPending("");
    }
  }

  function google() {
    if (!process.env.NEXT_PUBLIC_BACKEND_URL) return setError("Google sign-in is currently unavailable.");
    setPending("google");
    try {
      sessionStorage.setItem("oauth_redirect", target);
    } catch {
      // Google can still open when browser storage is disabled.
    }
    startGoogleLogin();
  }

  return (
    <main className={styles.page} data-dark={darkMode} data-signup={signup}>
      <header className={styles.header}>
        <Link href="/" aria-label="UniShare home" className={styles.brand}>
          <Image src="/images/logos/logounishare1.png" alt="" width={33} height={33} priority />
          <Wordmark dark={darkMode} className="text-[22px]" />
        </Link>
        <button type="button" onClick={toggleDarkMode} aria-label={darkMode ? "Use light theme" : "Use dark theme"}>
          <ThemeIcon size={22} aria-hidden />
        </button>
      </header>
      <aside className={styles.poster} aria-hidden="true">
        <div className={styles.headline}>Your campus,<br /><span>shared.</span></div>
        <div className={styles.photo}>
          <Image src="/images/home/campus-move-in.webp" alt="" fill sizes="(min-width: 900px) 60vw, (min-width: 500px) 440px, 100vw" priority />
        </div>
      </aside>
      <section className={styles.content} aria-labelledby="login-title">
        <div className={styles.formWrap}>
          <h1 id="login-title">{signup ? "Join UniShare" : "Welcome back"}</h1>
          <p className={styles.intro}>{signup ? "Create your student account." : "Sign in to your UniShare account."}</p>
          <button className={styles.google} type="button" disabled={!!pending} onClick={google}>
            <FcGoogle size={21} aria-hidden />
            {pending === "google" ? "Opening Google…" : "Continue with Google"}
          </button>
          <div className={styles.divider}>or use email</div>
          <form key={signup ? "register" : "login"} onSubmit={submit}>
            {signup && (
              <div className={styles.names}>
                <Field label="First name" name="firstName" icon={ControlUser} autoComplete="given-name" placeholder="Aarav" />
                <Field label="Last name" name="lastName" icon={ControlUser} autoComplete="family-name" placeholder="Sharma" />
              </div>
            )}
            <Field label="Email address" name="email" type="email" icon={ControlMail} placeholder="you@example.com"
              autoComplete={signup ? "email" : "username"} value={email} onChange={e => setEmail(e.target.value)} />
            {signup && <Field label="University (optional)" name="university" icon={ArtGraduationCap} placeholder="Lovely Professional University" required={false} />}
            {signup && <GenderField />}
            <Field label="Password" name="password" type="password" icon={ControlLock}
              placeholder={signup ? "Create a password" : "Enter your password"} minLength={signup ? 8 : undefined}
              autoComplete={signup ? "new-password" : "current-password"} aria-describedby={signup ? "requirements" : undefined} />
            {signup ? (
              <>
                <p className={styles.hint} id="requirements">Use 8+ characters with uppercase and lowercase letters, a number and a symbol.</p>
                <Field label="Confirm password" name="confirmPassword" icon={ControlLock} type="password" placeholder="Re-enter your password" autoComplete="new-password" />
                <label className={styles.terms}>
                  <input required type="checkbox" />
                  <span>I agree to the <Link href="/info/terms">Terms</Link> and <Link href="/info/privacy">Privacy Policy</Link>.</span>
                </label>
              </>
            ) : (
              <button type="button" className={styles.help} aria-expanded={help} onClick={() => setHelp(!help)}>Forgot password?</button>
            )}
            {help && <p className={styles.message}>If you joined with Google, use Continue with Google. For password help, <a href="mailto:support.unisharelpu@gmail.com">contact support</a>.</p>}
            {error && <p role="alert" className={styles.message}>{error}</p>}
            {notice && <p role="status" className={styles.message}>{notice}</p>}
            <button type="submit" className={styles.submit} disabled={!!pending}>
              {pending === "email" ? <ControlLoader size={20} className="animate-spin" aria-hidden /> : null}
              {signup ? "Create account" : "Sign in"}
              {!pending && <ActionArrowRight size={20} aria-hidden />}
            </button>
          </form>
          <p className={styles.switch}>
            {signup ? "Already have an account?" : "New to UniShare?"}{" "}
            <button type="button" disabled={!!pending} onClick={switchMode}>{signup ? "Sign in" : "Create account"}</button>
          </p>
          <CookieConsent inline />
          <footer className={styles.footer}>
            <Link href="/info/help">Help</Link>
            <Link href="/info/privacy">Privacy</Link>
            <Link href="/info/terms">Terms</Link>
          </footer>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense><Login /></Suspense>;
}
