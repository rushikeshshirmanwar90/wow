export type ApplicationStatus = 'new' | 'reviewing' | 'offered' | 'active' | 'completed' | 'declined' | 'withdrawn';
export type StatusResult = { reference: string; name: string; domain: string; plan: string; status: ApplicationStatus; appliedAt: string; certificateId: string | null };
export type CertificateResult = { certificateId: string; name: string; domain: string; months: number; startedAt: string; completedAt: string; issuedAt: string };
export type AdminRow = { id: string; reference: string; name: string; email: string; college: string; domain: string; plan: string; status: ApplicationStatus; createdAt: string };
export type AdminList = { items: AdminRow[]; total: number; page: number; pages: number; counts: Record<ApplicationStatus, number> };
export type AdminApplication = AdminRow & { phone: string; why: string; note: string; startedAt: string | null; completedAt: string | null; certificateId: string | null };
export class ApiError extends Error { constructor(public status: number, message: string, public fields: Record<string, string> = {}) { super(message); } }

/** Browser-side call to the WOW API. Throws ApiError with a message that is safe to show. */
export async function api<T>(path: string, options: { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, { method: options.method ?? 'GET', headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' }, body: options.body === undefined ? undefined : JSON.stringify(options.body), cache: 'no-store' });
  } catch { throw new ApiError(0, 'We could not reach the server. Check your connection and try again.'); }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'Something went wrong on our side. Please try again.', data?.fields);
  return data as T;
}
