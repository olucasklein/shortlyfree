import { createHash } from "crypto";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLE_NAME } from "./dynamo";

const MAX_PER_DAY = Number(process.env.CREATE_LIMIT_PER_DAY || 30);
const DAY_SECONDS = 24 * 60 * 60;

/**
 * Counter rows live in the links table under a "rate#" prefix. They carry no
 * ownerId, so they never appear in OwnerIndex queries, and DynamoDB's TTL
 * removes them, meaning no IP-derived value is kept beyond the window.
 */
const counterKey = (ip: string) => {
    const day = new Date().toISOString().slice(0, 10);
    const hash = createHash("sha256").update(`${ip}|${day}`).digest("hex").slice(0, 32);
    return `rate#${hash}`;
};

export const withinCreateLimit = async (sourceIp: string): Promise<boolean> => {
    if (!Number.isFinite(MAX_PER_DAY) || MAX_PER_DAY <= 0) return true;

    try {
        const { Attributes } = await docClient.send(new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { shortCode: counterKey(sourceIp) },
            UpdateExpression:
                "SET #c = if_not_exists(#c, :zero) + :one, expiresAt = if_not_exists(expiresAt, :exp)",
            ExpressionAttributeNames: { "#c": "count" },
            ExpressionAttributeValues: {
                ":zero": 0,
                ":one": 1,
                ":exp": Math.floor(Date.now() / 1000) + DAY_SECONDS,
            },
            ReturnValues: "UPDATED_NEW",
        }));

        return Number(Attributes?.count ?? 0) <= MAX_PER_DAY;
    } catch (error) {
        // never block link creation because the counter failed
        console.error("Rate limit check failed:", error);
        return true;
    }
};
