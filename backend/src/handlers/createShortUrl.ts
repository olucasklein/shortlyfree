import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { nanoid } from "nanoid";
import { docClient, TABLE_NAME } from "../utils/dynamo";
import { FRONTEND_URL, getOwnerToken, json } from "../utils/http";
import { validateLongUrl } from "../utils/validation";
import { withinCreateLimit } from "../utils/rateLimit";

const MAX_CODE_ATTEMPTS = 3;

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        let body: any;
        try {
            body = JSON.parse(event.body || "{}");
        } catch {
            return json(400, { message: "Invalid JSON body" });
        }

        const ownerId = getOwnerToken(event);
        if (!ownerId) {
            return json(400, { message: "Missing or malformed owner token" });
        }

        const validation = await validateLongUrl(body?.longUrl);
        if (!validation.ok) {
            return json(400, { message: validation.message });
        }

        const sourceIp = event.requestContext?.identity?.sourceIp || "unknown";
        if (!(await withinCreateLimit(sourceIp))) {
            return json(429, { message: "Daily limit reached. Try again tomorrow." });
        }

        for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
            const shortCode = nanoid(8);
            try {
                await docClient.send(new PutCommand({
                    TableName: TABLE_NAME,
                    Item: {
                        shortCode,
                        longUrl: validation.url,
                        hits: 0,
                        ownerId,
                        createdAt: new Date().toISOString(),
                    },
                    ConditionExpression: "attribute_not_exists(shortCode)",
                }));

                return json(201, {
                    shortCode,
                    // the frontend proxies /l/:code to this API, which keeps the public URL short
                    shortUrl: `${FRONTEND_URL}/l/${shortCode}`,
                });
            } catch (error: any) {
                if (error?.name !== "ConditionalCheckFailedException") throw error;
                // code already taken, try another one
            }
        }

        return json(503, { message: "Could not allocate a short code. Please try again." });
    } catch (error) {
        console.error("Error creating short URL:", error);
        return json(500, { message: "Internal server error" });
    }
};
