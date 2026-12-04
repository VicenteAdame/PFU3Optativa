export function extractApiError(err: any, fallback: string): string {
  if (err?.error?.detalles?.length) {
    return err.error.detalles.join(' · ');
  }
  if (err?.error?.error) {
    return err.error.error;
  }
  return fallback;
}
