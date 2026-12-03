import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container section" style={{ maxWidth: 640, textAlign: "center", paddingBlock: 80 }}>
      <span className="label">ERRO 404</span>
      <h1 style={{ marginTop: 12 }}>Página não encontrada.</h1>
      <p style={{ marginTop: 12, color: "var(--muted)" }}>
        O endereço informado não existe ou você não tem permissão para acessá-lo.
      </p>
      <div style={{ marginTop: 28 }}>
        <Link href="/" className="button">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
