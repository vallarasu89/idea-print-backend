import { SessionPayload } from "../services/auth.service";

declare global {
  namespace Express {
    interface Request {
      admin?: SessionPayload;
    }
  }
}
