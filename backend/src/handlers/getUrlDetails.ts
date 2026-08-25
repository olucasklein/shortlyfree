import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLE_NAME } from "../utils/dynamo";
import { json } from "../utils/http";
import { isValidShortCode } from "../utils/validation";

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const shortCode = event.pathParameters?.shortCode;

        if (!isValidShortCode(shortCode)) {
            return json(404, { message: "URL not found" });
        }

        const { Item } = await docClient.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: { shortCode },
        }));

        if (!Item) {
            return json(404, { message: "URL not found" });
        }

        return json(200, {
            shortCode: Item.shortCode,
            longUrl: Item.longUrl,
            hits: Item.hits,
        });
    } catch (error) {
        console.error("Error fetching URL details:", error);
        return json(500, { message: "Internal server error" });
    }
};
