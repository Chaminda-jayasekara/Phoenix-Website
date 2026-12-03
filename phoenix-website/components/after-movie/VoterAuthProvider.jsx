"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext(null);
export const useVoterAuth = () => useContext(AuthContext);

const GSI_SRC = "https://accounts.google.com/gsi/client";

function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    let script = document.querySelector(`script[src="${GSI_SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = GSI_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => reject(new Error("Couldn't load Google sign-in. Check your connection or ad-blocker.")));
  });
}

export default function VoterAuthProvider({ initialUser, children }) {
  const router = useRouter();
  const [user, setUser] = useState(initialUser || null);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const buttonRef = useRef(null);
  const resolverRef = useRef(null);
  const credentialHandlerRef = useRef(null);

  const finish = useCallback((ok) => {
    setModalOpen(false);
    setBusy(false);
    if (resolverRef.current) {
      resolverRef.current(ok);
      resolverRef.current = null;
    }
  }, []);

  // Called when Google hands us a signed-in credential.
  credentialHandlerRef.current = async (response) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/after-movie/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: response.credential }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Sign-in failed. Please try again.");
      setUser({ name: data.name });
      finish(true);
      router.refresh(); // reloads "which videos did I like" for this account
    } catch (e) {
      setBusy(false);
      setError(e.message);
    }
  };

  // Resolves true once the person is signed in, false if they cancel.
  const requireSignIn = useCallback(() => {
    if (user) return Promise.resolve(true);
    setError("");
    setModalOpen(true);
    return new Promise((resolve) => {
      resolverRef.current = resolve;
    });
  }, [user]);

  const markSignedOut = useCallback(() => setUser(null), []);

  const signOut = useCallback(async () => {
    await fetch("/api/after-movie/auth/signout", { method: "POST" }).catch(() => {});
    setUser(null);
    window.google?.accounts?.id?.disableAutoSelect?.();
    router.refresh();
  }, [router]);

  // When the popup opens: show One Tap AND render the normal Google button
  // (One Tap can be blocked or snoozed by the browser, the button always works).
  useEffect(() => {
    if (!modalOpen) return;
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setError("Google sign-in isn't set up yet.");
      return;
    }
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        if (cancelled) return;
        if (!window.__phoenixGsiInit) {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (r) => credentialHandlerRef.current?.(r),
            auto_select: false,
            cancel_on_tap_outside: false,
            itp_support: true,
          });
          window.__phoenixGsiInit = true;
        }
        if (buttonRef.current) {
          buttonRef.current.innerHTML = "";
          window.google.accounts.id.renderButton(buttonRef.current, {
            theme: "filled_blue",
            size: "large",
            shape: "pill",
            text: "continue_with",
            width: 260,
          });
        }
        window.google.accounts.id.prompt(); // One Tap
      })
      .catch((e) => setError(e.message));
    return () => {
      cancelled = true;
      window.google?.accounts?.id?.cancel?.();
    };
  }, [modalOpen]);

  return (
    <AuthContext.Provider value={{ user, requireSignIn, markSignedOut, signOut }}>
      {children}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to like"
        >
          <div className="w-full max-w-sm bg-surface border border-border rounded-2xl p-6 text-center">
            <div className="text-3xl mb-2" aria-hidden>
              ♥
            </div>
            <h2 className="font-extrabold text-lg">Sign in to like</h2>
            <p className="text-muted text-[12.5px] mt-1 mb-4">
              Sign in with Google so every person gets one fair like. We only use your Google account to prevent
              duplicate likes.
            </p>
            <div className="flex justify-center min-h-[44px]">
              <div ref={buttonRef} />
            </div>
            {busy && <div className="text-muted text-[12px] mt-3">Signing you in…</div>}
            {error && <div className="text-danger text-[12px] mt-3">{error}</div>}
            <button onClick={() => finish(false)} className="text-muted text-[12.5px] mt-5">
              Cancel
            </button>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

// Small status line shown above the videos.
export function VoterBar() {
  const { user, requireSignIn, signOut } = useVoterAuth();
  return (
    <div className="flex items-center justify-between gap-3 bg-surface border border-border rounded-xl px-4 py-2.5 mb-5 text-[12.5px]">
      {user ? (
        <>
          <span className="text-muted">
            Signed in as <span className="text-white font-semibold">{user.name}</span>
          </span>
          <button onClick={signOut} className="text-flame2 font-semibold">
            Sign out
          </button>
        </>
      ) : (
        <>
          <span className="text-muted">Sign in with Google to like videos</span>
          <button onClick={() => requireSignIn()} className="text-flame2 font-semibold">
            Sign in
          </button>
        </>
      )}
    </div>
  );
}
