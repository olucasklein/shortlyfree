import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";

export const FRONTEND_URL = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");

export const OWNER_HEADER = "x-owner-token";

const headers = {
    "Access-Control-Allow-Origin": FRONTEND_URL,
    "Access-Control-Allow-Headers": `Content-Type,${OWNER_HEADER}`,
    "Content-Type": "application/json",
};

export const json = (statusCode: number, body: unknown): APIGatewayProxyResult => ({
    statusCode,
    headers,
    body: JSON.stringify(body),
});

export const redirect = (location: string): APIGatewayProxyResult => ({
    statusCode: 302,
    headers: { ...headers, Location: location },
    body: "",
});

/** Header lookup is case-insensitive; API Gateway does not normalise casing for us. */
export const getOwnerToken = (event: APIGatewayProxyEvent): string | undefined => {
    const found = Object.entries(event.headers || {}).find(
        ([key]) => key.toLowerCase() === OWNER_HEADER,
    );
    const value = found?.[1]?.trim();
    // the client generates 32 hex chars; a high floor keeps weak self-assigned tokens out
    return value && /^[A-Za-z0-9_-]{24,64}$/.test(value) ? value : undefined;
};
