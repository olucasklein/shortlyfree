import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

const isLocal = process.env.IS_OFFLINE || process.env.NODE_ENV === 'development';

// Mock client for local development if no AWS credentials/Local DynamoDB are provided
const mockItems: Record<string, any> = {};

class MockDocClient {
  async send(command: any): Promise<any> {
    const input = command.input;
    if (command instanceof PutCommand) {
      if (input?.Item) {
        mockItems[input.Item.shortCode] = input.Item;
        console.log(`[MOCK DB] Saved: ${input.Item.shortCode} -> ${input.Item.longUrl}`);
      }
      return {};
    }
    if (command instanceof GetCommand) {
      const item = input?.Key?.shortCode ? mockItems[input.Key.shortCode] : undefined;
      console.log(`[MOCK DB] Retrieval ${input?.Key?.shortCode}: ${item ? 'Found' : 'Not Found'}`);
      return { Item: item };
    }
    if (command instanceof QueryCommand) {
      const owner = input?.ExpressionAttributeValues?.[":owner"];
      const items = Object.values(mockItems).filter((i: any) => i.ownerId === owner);
      console.log(`[MOCK DB] Query owner ${owner}: ${items.length} item(s)`);
      return { Items: items };
    }
    if (command instanceof UpdateCommand) {
      const shortCode = input?.Key?.shortCode;
      if (shortCode && mockItems[shortCode]) {
        mockItems[shortCode].hits = (mockItems[shortCode].hits || 0) + (input.ExpressionAttributeValues?.[":inc"] || 1);
        console.log(`[MOCK DB] Updated hits for ${shortCode}: ${mockItems[shortCode].hits}`);
      }
      return {};
    }
    return {};
  }
}

let docClient: any;

if (isLocal && !process.env.AWS_ACCESS_KEY_ID) {
  console.log("Running in LOCAL MOCK mode (No DynamoDB required)");
  docClient = new MockDocClient();
} else {
  const client = new DynamoDBClient({});
  docClient = DynamoDBDocumentClient.from(client);
}

export { docClient };
export const TABLE_NAME = process.env.URL_TABLE || "ShortUrls";
