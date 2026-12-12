import { authenticate } from "@/lib/server/authenticate";

export const dynamic = "force-dynamic";

export const POST = (request: Request) => authenticate(request, "/auth/resend-otp");