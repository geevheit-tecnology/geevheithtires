export class ApiError extends Error {constructor(message:string,public status:number){super(message);this.name="ApiError";}}
export async function api(path: string, body?: unknown, method?: string) {
  const res = await fetch(`/api/backend/${path}`, {
    method: method || (body ? "POST" : "GET"),
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (res.status === 402 && data.code === "plan_payment_required") {
    window.dispatchEvent(new Event("plan-payment-required"));
  }
  if (res.status === 503 && data.code === "platform_maintenance") {
    window.dispatchEvent(new Event("platform-maintenance"));
  }
  if (!res.ok)
    throw new ApiError(data.title || "Não foi possível concluir a solicitação.",res.status);
  return data;
}
