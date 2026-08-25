import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLE_NAME } from "../utils/dynamo";
import { FRONTEND_URL, json, redirect } from "../utils/http";

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const shortCode = event.pathParameters?.shortCode;

        if (!shortCode) {
            return json(400, { message: "Short code is required" });
        }

        const { Item } = await docClient.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: { shortCode },
        }));

        if (!Item) {
            return redirect(`${FRONTEND_URL}/go/${shortCode}`);
        }

        try {
            await docClient.send(new UpdateCommand({
                TableName: TABLE_NAME,
                Key: { shortCode },
                UpdateExpression: "SET hits = hits + :inc",
                ExpressionAttributeValues: { ":inc": 1 },
            }));
        } catch (error) {
            console.error("Error updating hit counter:", error);
        }

        // send the visitor to the frontend interstitial, which shows the destination first
        return redirect(`${FRONTEND_URL}/go/${shortCode}`);
    } catch (error) {
        console.error("Error redirecting URL:", error);
        return json(500, { message: "Internal server error" });
    }
};
