import { promises as dns } from "dns";
import { FRONTEND_URL } from "./http";

export const MAX_URL_LENGTH = 2048;

// nanoid's default alphabet is A-Za-z0-9_-
const SHORT_CODE = /^[A-Za-z0-9_-]{1,32}$/;

/** Path params end up in the Location header, so reject anything outside the code alphabet. */
export const isValidShortCode = (code: unknown): code is string =>
    typeof code === "string" && SHORT_CODE.test(code);

/**
 * Turns every IPv4 spelling the URL parser accepts into a dotted quad:
 * 2130706433, 0x7f000001, 017700000001 and 127.1 all mean 127.0.0.1.
 * Returns null when the host is a name rather than an address.
 */
const toDottedQuad = (host: string): string | null => {
    const parts = host.split(".");
    if (parts.length > 4 || parts.some((p) => p === "")) return null;

    const nums: number[] = [];
    for (const part of parts) {
        let n: number;
        if (/^0[xX][0-9a-fA-F]+$/.test(part)) n = parseInt(part, 16);
        else if (/^0[0-7]+$/.test(part)) n = parseInt(part, 8);
        else if (/^\d+$/.test(part)) n = parseInt(part, 10);
        else return null;
        if (!Number.isFinite(n) || n < 0) return null;
        nums.push(n);
    }

    // the last part absorbs the remaining bytes: 127.1 -> 127.0.0.1
    const last = nums.pop() as number;
    const maxLast = 2 ** (8 * (4 - nums.length));
    if (last >= maxLast) return null;
    if (nums.some((n) => n > 255)) return null;

    const bytes = [...nums];
    for (let i = 4 - nums.length - 1; i >= 0; i--) {
        bytes.push((last >>> (8 * i)) & 0xff);
    }
    return bytes.join(".");
};

const isPrivateIpv4 = (ip: string): boolean => {
    const [a, b] = ip.split(".").map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true; // link-local, incl. 169.254.169.254 metadata
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // carrier-grade NAT
    if (a >= 224) return true; // multicast and reserved
    return false;
};

const isPrivateIpv6 = (host: string): boolean => {
    const h = host.toLowerCase().replace(/^\[|\]$/g, "");
    if (h === "::1" || h === "::") return true;
    if (/^f[cd][0-9a-f]{2}:/.test(h)) return true; // unique-local fc00::/7
    if (/^fe[89ab][0-9a-f]:/.test(h)) return true; // link-local fe80::/10
    // IPv4-mapped (::ffff:127.0.0.1) and IPv4-compatible forms
    const mapped = h.match(/(\d{1,3}(?:\.\d{1,3}){3})$/);
    if (mapped && h.includes(":")) return isPrivateIpv4(mapped[1]);
    return false;
};

/** Literal-address check. Does not resolve names. */
const isPrivateLiteral = (hostname: string): boolean => {
    const host = hostname.toLowerCase();

    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return true;
    if (host.includes(":")) return isPrivateIpv6(host);

    const quad = toDottedQuad(host.replace(/^\[|\]$/g, ""));
    return quad ? isPrivateIpv4(quad) : false;
};

/**
 * Best effort: a name like 127.0.0.1.nip.io looks public but resolves to loopback.
 * DNS can change after this check, so it narrows the window rather than closing it.
 */
const resolvesToPrivate = async (hostname: string): Promise<boolean> => {
    try {
        const records = await dns.lookup(hostname, { all: true });
        return records.some(({ address, family }) =>
            family === 6 ? isPrivateIpv6(address) : isPrivateIpv4(address),
        );
    } catch {
        // unresolvable host: let it through, the visitor's browser will fail to load it
        return false;
    }
};

export type UrlValidation = { ok: true; url: string } | { ok: false; message: string };

export const validateLongUrl = async (raw: unknown): Promise<UrlValidation> => {
    if (typeof raw !== "string" || !raw.trim()) {
        return { ok: false, message: "URL is required" };
    }

    const value = raw.trim();

    if (value.length > MAX_URL_LENGTH) {
        return { ok: false, message: `URL must be at most ${MAX_URL_LENGTH} characters` };
    }

    let parsed: URL;
    try {
        parsed = new URL(value);
    } catch {
        return { ok: false, message: "Invalid URL format" };
    }

    // blocks javascript: and data:, which would otherwise execute on the interstitial
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return { ok: false, message: "Only http and https URLs are supported" };
    }

    if (isPrivateLiteral(parsed.hostname)) {
        return { ok: false, message: "This host cannot be shortened" };
    }

    try {
        if (parsed.hostname.toLowerCase() === new URL(FRONTEND_URL).hostname.toLowerCase()) {
            return { ok: false, message: "Cannot shorten a link to this site" };
        }
    } catch {
        // FRONTEND_URL is malformed; skip the self-reference check rather than reject everything
    }

    if (await resolvesToPrivate(parsed.hostname)) {
        return { ok: false, message: "This host cannot be shortened" };
    }

    return { ok: true, url: value };
};
