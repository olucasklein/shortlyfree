import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { nanoid } from "nanoid";
import { docClient, TABLE_NAME } from "../utils/dynamo";
import { FRONTEND_URL, json } from "../utils/http";

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const body = JSON.parse(event.body || "{}");
        const { longUrl } = body;

        if (!longUrl) {
            return json(400, { message: "URL is required" });
        }

        let parsed: URL;
        try {
            parsed = new URL(longUrl);
        } catch {
            return json(400, { message: "Invalid URL format" });
        }

        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return json(400, { message: "Only http and https URLs are supported" });
        }

        const shortCode = nanoid(8);
        const sourceIp = event.requestContext.identity.sourceIp || "unknown";

        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: {
                shortCode,
                longUrl,
                hits: 0,
                createdByIp: sourceIp,
                createdAt: new Date().toISOString(),
            },
        }));

        return json(201, {
            shortCode,
            // the frontend proxies /l/:code to this API, which keeps the public URL short
            shortUrl: `${FRONTEND_URL}/l/${shortCode}`,
        });
    } catch (error) {
        console.error("Error creating short URL:", error);
        return json(500, { message: "Internal server error" });
    }
};
