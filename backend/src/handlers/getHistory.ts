import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLE_NAME } from "../utils/dynamo";
import { getOwnerToken, json } from "../utils/http";

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const ownerId = getOwnerToken(event);

        // no token means no links yet; never fall back to a broader query
        if (!ownerId) {
            return json(200, { history: [] });
        }

        const { Items } = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            IndexName: "OwnerIndex",
            KeyConditionExpression: "ownerId = :owner",
            ExpressionAttributeValues: { ":owner": ownerId },
            Limit: 50,
        }));

        const history = (Items || []).map((item: Record<string, any>) => ({
            shortCode: item.shortCode,
            longUrl: item.longUrl,
            hits: item.hits,
            createdAt: item.createdAt,
        }));

        return json(200, { history });
    } catch (error) {
        console.error("Error fetching URL history:", error);
        return json(500, { message: "Internal server error" });
    }
};
