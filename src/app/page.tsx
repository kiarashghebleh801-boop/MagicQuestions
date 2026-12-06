"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function HomePage() {
  const router = useRouter();
  const [accessError, setAccessError] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      controller.abort();
      if (active) setAccessError(true);
    }, 12000);
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (!active || controller.signal.aborted) return;
      if (error) throw error;
      if (!data.session) {
        router.replace("/login");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("banned")
        .eq("id", data.session.user.id)
        .abortSignal(controller.signal).maybeSingle();

      if (!active || controller.signal.aborted) return;
      if (profileError) throw profileError;
      if (profile?.banned) {
        router.replace("/banned");
        return;
      }

      router.replace("/igcse");
    }).catch(() => {
      if (active) setAccessError(true);
    }).finally(() => window.clearTimeout(timer));
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [router]);

  if (accessError) return <main className="authPage"><section className="authCard" role="alert">
    <h1>We couldn't check your account</h1>
    <p>Try again, or sign in again if your saved session is stuck.</p>
    <button onClick={() => window.location.reload()}>Retry</button>{" "}
    <a href="/login?reauth=1">Sign in again</a>
  </section></main>;

  return (
    <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#080808",color:"#f5e3a3"}}>
      <div className="authLogo" style={{margin:0,color:"inherit"}}><span style={{color:"#d4af37"}}>✦</span> MagicQuestions</div>
    </main>
  );
}
