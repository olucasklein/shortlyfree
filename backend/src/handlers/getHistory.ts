import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, TABLE_NAME } from "../utils/dynamo";
import { json } from "../utils/http";

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const sourceIp = event.requestContext.identity.sourceIp || "unknown";

        const { Items } = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            IndexName: "IpIndex",
            KeyConditionExpression: "createdByIp = :ip",
            ExpressionAttributeValues: { ":ip": sourceIp },
        }));

        return json(200, { history: Items || [] });
    } catch (error) {
        console.error("Error fetching URL history:", error);
        return json(500, { message: "Internal server error" });
    }
};
