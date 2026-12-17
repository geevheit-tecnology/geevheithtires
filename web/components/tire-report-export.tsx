"use client";

import { useRef, useState } from "react";
import { api } from "./api";
import { downloadBlob, downloadText } from "./download-text";
import { causes, type RemovalReport } from "./tire-removal-report";

export type TireReportEvent = {
  id: string;
  tire_id: string;
  code: string;
  brand: string;
  size: string;
  action: string;
  to_state: string;
  created_at: string;
  tracked_km: number;
  life_number: number;
  supplier: string;
  cost_cents: number;
  reason: string;
  plate: string | null;
  plate_inferred?: boolean;
  actor_name: string;
  removal_report?: RemovalReport;
};

const actions: Record<string, string> = {
  REMOVE: "Retirada",
  DISCARD: "Descarte",
  RECAP_SEND: "Envio à recapagem",
  RECAP_RETURN: "Recapagem concluída",
};
const timezone = "America/Sao_Paulo";
const dateTime = new Intl.DateTimeFormat("pt-BR", {
  timeZone: timezone, dateStyle: "short", timeStyle: "short",
});

export function reportOccurrence(event: TireReportEvent) {
  return event.to_state === "DESCARTADO" ? "Descarte / perda de carcaça" : actions[event.action] || event.action;
}

export function reportDate(timestamp: string) {
  return dateTime.format(new Date(timestamp));
}

function reportFilters(query: string) {
  const params = new URLSearchParams(query);
  const formatDay = (key: string) => params.get(key)?.split("-").reverse().join("/") || "sem limite";
  return [
    `Período em São Paulo: ${formatDay("from")} a ${formatDay("to")}`,
    `Código: ${params.get("code") || "todos"}`,
    `Placa: ${params.get("plate") || "todas"}`,
    `Ocorrência: ${actions[params.get("kind") || ""] || "todas"}`,
  ].join(" · ");
}

const headings = ["Data", "Pneu", "Placa", "Ocorrência", "Vida", "Km rastreados", "Fornecedor", "Custo (R$)"];

function reportRow(event: TireReportEvent) {
  const cause = event.removal_report?.cause;
  return [
    reportDate(event.created_at),
    `${event.code} · ${event.brand} ${event.size}`,
    event.plate ? `${event.plate}${event.plate_inferred ? " (última)" : ""}` : "—",
    cause ? `${reportOccurrence(event)}: ${causes[cause] || cause}` : reportOccurrence(event),
    event.life_number || "—",
    event.tracked_km,
    event.supplier || "—",
    (event.cost_cents / 100).toFixed(2).replace(".", ","),
  ];
}

function csvCell(value: string | number) {
  const text = String(value);
  const safe = typeof value === "string" && /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

async function loadOccurrences(events: TireReportEvent[], next: string, query: string) {
  const all = [...events];
  const seen = new Set<string>();
  const params = new URLSearchParams(query);
  params.set("view", "events");
  for (let cursor = next; cursor;) {
    if (seen.has(cursor)) throw new Error("O relatório mudou durante a exportação. Reaplique os filtros.");
    seen.add(cursor);
    params.set("before", cursor);
    const page = await api(`tire-reports?${params}`);
    all.push(...page.events);
    cursor = page.next_cursor;
  }
  return all;
}

async function createPdf(rows: ReturnType<typeof reportRow>[], filters: string) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const pdf = new jsPDF({ orientation: "landscape" });
  pdf.setProperties({ title: "GeevheitTire - Relatório de pneus" });
  pdf.setFontSize(17);
  pdf.text("Relatório de ocorrências dos pneus", 14, 16);
  pdf.setFontSize(9);
  const subtitle: string[] = pdf.splitTextToSize(filters, 268);
  pdf.text(subtitle, 14, 23);
  autoTable(pdf, {
    head: [headings],
    body: rows.map((row) => row.map(String)),
    startY: 27 + subtitle.length * 4,
    styles: { fontSize: 8, overflow: "linebreak" },
    headStyles: { fillColor: [37, 76, 59] },
    didDrawPage: ({ pageNumber }) => {
      pdf.text(`GeevheitTire · Página ${pageNumber}`, 14, 201);
    },
  });
  return new File([pdf.output("blob")], "relatorio-pneus-geevheittire.pdf", { type: "application/pdf" });
}

function printReport(rows: ReturnType<typeof reportRow>[], filters: string) {
  document.getElementById("tire-report-print")?.remove();
  const root = document.createElement("section");
  root.id = "tire-report-print";
  const heading = document.createElement("h1");
  heading.textContent = "Relatório de ocorrências dos pneus";
  const subtitle = document.createElement("p");
  subtitle.textContent = filters;
  const table = document.createElement("table");
  const header = table.createTHead().insertRow();
  for (const name of headings) {
    const cell = document.createElement("th");
    cell.textContent = name;
    header.append(cell);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const element = body.insertRow();
    for (const value of row) element.insertCell().textContent = String(value);
  }
  root.append(heading, subtitle, table);
  document.body.append(root);
  window.addEventListener("afterprint", () => root.remove(), { once: true });
  window.print();
}

export function TireReportExport({ events, next, query, busy }: {
  events: TireReportEvent[];
  next: string;
  query: string;
  busy: boolean;
}) {
  const [working, setWorking] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const lock = useRef(false);

  async function exportReport(kind: "print" | "pdf" | "csv") {
    if (lock.current || !events.length) return;
    lock.current = true;
    setWorking(true);
    setError("");
    try {
      const occurrences = await loadOccurrences(events, next, query);
      const rows = occurrences.map(reportRow);
      if (kind === "print") {
        printReport(rows, reportFilters(query));
      } else if (kind === "pdf") {
        const pdf = await createPdf(rows, reportFilters(query));
        setFile(pdf);
        downloadBlob(pdf.name, pdf);
      } else {
        const csv = [
          [...headings, "Código", "Marca", "Medida", "Motivo", "Avaliação", "Responsável"],
          ...rows.map((row, index) => {
            const event = occurrences[index];
            return [...row, event.code, event.brand, event.size, event.reason, event.removal_report?.assessment || "", event.removal_report?.responsible || event.actor_name || ""];
          }),
        ].map((row) => row.map(csvCell).join(";")).join("\r\n");
        downloadText("relatorio-pneus-geevheittire.csv", "\uFEFF" + csv, "text/csv;charset=utf-8");
      }
    } catch (err) {
      setError((err as Error).message || "Não foi possível exportar o relatório.");
    } finally {
      lock.current = false;
      setWorking(false);
    }
  }

  const disabled = busy || working || !events.length;
  const canShare = file && typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] });
  return (
    <div>
      <div className="commercial-actions">
        <button type="button" className="button outline" disabled={disabled} onClick={() => void exportReport("print")}>Imprimir</button>
        <button type="button" className="button outline" disabled={disabled} onClick={() => void exportReport("pdf")}>Baixar PDF</button>
        <button type="button" className="button outline" disabled={disabled} onClick={() => void exportReport("csv")}>Exportar para Excel (CSV)</button>
      </div>
      {working && <p role="status">Preparando relatório…</p>}
      {file && !busy && (
        <p>
          {canShare ? <button type="button" className="table-link" onClick={async () => {
            try {
              await navigator.share({ files: [file], title: "Relatório de pneus" });
            } catch (err) {
              if ((err as Error).name !== "AbortError") setError("Abra o e-mail e anexe o PDF baixado.");
            }
          }}>Compartilhar PDF</button> : null}{" "}
          <a className="table-link" href="mailto:?subject=Relat%C3%B3rio%20de%20pneus%20GeevheitTire">Abrir e-mail</a>
          {" · "}Se abrir o e-mail, anexe o PDF baixado.
        </p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
