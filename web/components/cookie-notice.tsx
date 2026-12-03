"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const noticeKey = "geevheittire-cookie-notice-v1";

export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(localStorage.getItem(noticeKey) !== "seen");
    } catch {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(noticeKey, "seen");
    } catch {}
    setVisible(false);
  }

  if (!visible) return null;
  return <aside className="container surface cookie-notice" aria-label="Aviso de cookies">
    <p>Usamos cookies essenciais para autenticação e segurança. <Link href="/cookies">Política de Cookies</Link></p>
    <button type="button" className="button" onClick={dismiss}>Entendi</button>
  </aside>;
}
