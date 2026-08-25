import { APIGatewayProxyResult } from "aws-lambda";

export const FRONTEND_URL = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");

const headers = {
    "Access-Control-Allow-Origin": FRONTEND_URL,
    "Access-Control-Allow-Credentials": true,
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
