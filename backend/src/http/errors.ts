/** An error whose message is safe to show to the caller. Anything else becomes a generic 500. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
  }
}
export const badRequest = (msg: string, fieldErrors?: Record<string, string>) => new HttpError(400, msg, fieldErrors);
export const unauthorized = (msg = "Sign in required.") => new HttpError(401, msg);
export const forbidden = (msg = "You are not allowed to do that.") => new HttpError(403, msg);
export const notFound = (msg = "Not found.") => new HttpError(404, msg);
export const conflict = (msg: string, fieldErrors?: Record<string, string>) => new HttpError(409, msg, fieldErrors);
export const unprocessable = (fieldErrors: Record<string, string>, msg = "Please check the highlighted fields.") =>
  new HttpError(422, msg, fieldErrors);
export const tooMany = (msg = "Too many requests. Please try again later.") => new HttpError(429, msg);
