import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactEventHandler,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { Link, Navigate, useLocation } from "react-router";

import logo from "../../../assets/brand/logo/logo_no_background.png";
import backArrow from "../../../assets/icons/navigation/back.svg";
import continueArrow from "../../../assets/icons/navigation/continue.svg";
import { useAuth } from "../../../context/useAuth";
import { ApiError } from "../../../services/api";

import "./authForm.css";

type AuthFormProps = {
  mode: "login" | "register";
  children: ReactNode;
  onReset?: ReactEventHandler<HTMLFormElement>;
};

type FieldName = "username" | "email" | "password" | "confirmPassword" | "realName";
type FormError = { message: string; field?: FieldName; suggestion?: string };

const AuthErrorContext = createContext<{ error: FormError | null; id: string } | null>(null);

function registrationErrorField(message: string): FieldName | undefined {
  const field = /\b(username|email|password|real name)\b/i.exec(message)?.[1]?.toLowerCase();
  if (field === "real name") return "realName";
  if (field === "username" || field === "email" || field === "password") return field;
}

type AuthFieldProps = Pick<InputHTMLAttributes<HTMLInputElement>,
  "type" | "autoComplete" | "maxLength" | "value" | "onChange" | "aria-describedby"> & {
  label: string;
  name: FieldName;
  optional?: boolean;
};

/** Editable form field shared by the login and registration screens. */
export function AuthField({
  label, name, optional = false, "aria-describedby": helpId, ...inputProps
}: AuthFieldProps) {
  const feedback = useContext(AuthErrorContext);
  const errorId = feedback?.error?.field === name ? feedback.id : undefined;
  const suggestionId = errorId && feedback?.error?.suggestion ? `${errorId}-suggestion` : undefined;
  const description = [helpId, errorId, suggestionId].filter(Boolean).join(" ");

  return (
    <label className="auth-field">
      <span className="auth-field__label">
        {label}
        {optional && <span className="auth-field__optional">(Optional)</span>}
      </span>
      <input
        className="auth-field__input"
        name={name}
        required={!optional}
        aria-invalid={errorId ? true : undefined}
        aria-describedby={description || undefined}
        {...inputProps}
      />
    </label>
  );
}

/** Shared layout for both the login and registration forms */
export default function AuthForm({ mode, children, onReset }: AuthFormProps) {
  const isRegister = mode === "register";
  const { session, login, register, retry, logout } = useAuth();
  const { state } = useLocation();
  const from = (state as { from?: unknown } | null)?.from;
  const destination = typeof from === "string" && /^\/(?:trainer|simulator|teams)\/?(?:[?#]|$)/i.test(from) ? from : "/";
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<FormError | null>(null);
  const [announceError, setAnnounceError] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLParagraphElement>(null);
  const errorId = useId();
  const checking = session.status === "checking";
  const suggestionId = `${errorId}-suggestion`;

  useLayoutEffect(() => {
    if (!error || pending) return;
    const field = error.field && formRef.current?.elements.namedItem(error.field);
    if (field instanceof HTMLInputElement && !field.disabled) field.focus();
    else summaryRef.current?.focus();
  }, [error, pending]);

  function reportError(next: FormError) {
    const field = next.field && formRef.current?.elements.namedItem(next.field);
    setAnnounceError(field === document.activeElement);
    setError(next);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || session.status !== "guest") return;

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const username = String(form.get("username") ?? "");
    const password = String(form.get("password") ?? "");

    if (!username.trim() || !password.trim()) {
      reportError({ message: "Enter your username and password.", field: !username.trim() ? "username" : "password" });
      return;
    }
    if (isRegister && form.get("confirmPassword") !== password) {
      reportError({
        message: "The passwords do not match.",
        field: "confirmPassword",
        suggestion: "Enter the same password in both fields.",
      });
      return;
    }

    if (isRegister && new TextEncoder().encode(password).length > 72) {
      reportError({
        message: "The password must be at most 72 bytes in UTF-8. Some characters use more than one byte.",
        field: "password",
        suggestion: "Use a shorter password.",
      });
      return;
    }

    submitting.current = true;
    setPending(true);
    setError(null);

    try {
      if (isRegister) {
        const realName = String(form.get("realName") ?? "").trim();
        await register({
          username: username.trim(),
          password,
          email: String(form.get("email") ?? "").trim(),
          realName: realName || undefined,
        });
      } else {
        await login({ username, password });
      }
      formElement.reset();
    } catch (failure) {
      const message = failure instanceof ApiError && failure.status < 500
        ? failure.message
        : "Could not reach the service. Please try again.";
      const field = isRegister ? registrationErrorField(message) : undefined;
      let suggestion: string | undefined;
      if (isRegister && /already exists/i.test(message)) {
        if (field === "username") suggestion = "Choose another username.";
        if (field === "email") suggestion = "Enter a different email address, or log in to the existing account.";
      } else if (field === "email" && /format/i.test(message)) {
        suggestion = "Use an address in the form name@example.com.";
      } else if (!isRegister && failure instanceof ApiError && failure.status === 401) {
        suggestion = "Check your username and password and try again.";
      }
      reportError({ message, field, suggestion });
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  if (session.status === "authenticated") return <Navigate to={destination} replace />;

  return (
    <main id="main-content" tabIndex={-1} className={`auth-page auth-page--${mode}`} aria-labelledby="auth-title">
      <section className="auth-card">
        <header className="auth-card__heading">
          <img src={logo} width="77" height="77" alt="" />
          <h1 id="auth-title">{isRegister ? "Sign " : "Log "}<span>{isRegister ? "up" : "in"}</span></h1>
        </header>

        <form
          ref={formRef}
          method="post"
          onSubmit={handleSubmit}
          onReset={onReset}
          onInput={event => {
            const name = (event.target as HTMLInputElement).name;
            if (!error?.field || error.field === name || (error.field === "confirmPassword" && name === "password")) {
              setError(null);
            }
          }}
        >
          <fieldset
            className="auth-card__fields"
            disabled={pending || session.status !== "guest"}
            aria-label="Account details"
          >
            <AuthErrorContext.Provider value={{ error, id: errorId }}>
              {children}
            </AuthErrorContext.Provider>
          </fieldset>

          <div className="auth-card__actions">
            <Link to="/" className="auth-card__action auth-card__action--back">
              <img src={backArrow} width="18" height="16" alt="" />
              Back
            </Link>
            <button
              className="auth-card__action auth-card__action--continue"
              type="submit"
              disabled={pending || session.status !== "guest"}
            >
              Continue
              <img src={continueArrow} width="18" height="16" alt="" />
            </button>
          </div>
          <span className="visually-hidden" role="status">
            {pending ? "Sending…" : checking ? "Checking your session…" : ""}
          </span>
          <span className="visually-hidden" role="alert">
            {error && announceError && [error.message, error.suggestion].filter(Boolean).join(" ")}
          </span>
          {pending && <p className="auth-card__status" aria-hidden="true">Sending…</p>}
          {checking && <p className="auth-card__status" aria-hidden="true">Checking your session…</p>}
          {error && session.status === "guest" && (
            <>
              <p
                ref={summaryRef}
                id={errorId}
                className="auth-card__status"
                tabIndex={-1}
                aria-describedby={error.suggestion ? suggestionId : undefined}
              >
                {error.message}
              </p>
              {error.suggestion && <span id={suggestionId} className="visually-hidden">{error.suggestion}</span>}
            </>
          )}
          {session.status === "error" && (
            <div className="auth-card__status">
              <p role="alert">Could not load your profile.</p>
              <button type="button" onClick={retry}>Retry</button>{" · "}
              <button type="button" onClick={logout}>Use another account</button>
            </div>
          )}
        </form>
      </section>

      <p className="auth-page__switch">
        {isRegister ? "Already have an account? " : "New to TrainerForge? "}
        <Link to={isRegister ? "/login" : "/register"} state={state}>{isRegister ? "Log in" : "Sign up"}</Link>
      </p>
    </main>
  );
}
