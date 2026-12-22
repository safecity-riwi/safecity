export class EvidenceError extends Error {
  constructor(
    readonly status: 400 | 403 | 404 | 409 | 413 | 502,
    message: string,
  ) {
    super(message);
  }
}
