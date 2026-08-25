# ShortlyFree

A free, serverless URL shortener. Paste a long link, get a short one, and see how many times it was opened.

No account, no tracking. Recent links are grouped by the IP address that created them.

**[Live demo →](https://shortlyfree.vercel.app)**

![ShortlyFree home page, showing the shortener form and a table of recent links](project.png)

---

## How it works

```
Visitor opens  https://<domain>/l/abc12345
      │
      ▼
Vercel rewrite  ──►  API Gateway  GET /{shortCode}
                          │
                          ▼
                  redirectUrl Lambda
                   • looks up the code in DynamoDB
                   • increments the click counter
                   • 302 → <domain>/go/abc12345
                          │
                          ▼
             Frontend interstitial (/go/:code)
              • shows the destination URL
              • 3s countdown, then sends the visitor there
```

Short links resolve on the project's own domain rather than the raw API Gateway URL, and every visit passes through an interstitial so the destination is visible before the visitor lands on it.

## Stack

| Layer    | Technology                                          |
| -------- | --------------------------------------------------- |
| Frontend | React, Vite, TypeScript, Tailwind CSS (on Vercel)    |
| Backend  | AWS Lambda + API Gateway, Serverless Framework v3    |
| Database | DynamoDB, with a GSI on the creator's IP address     |

## API

| Method | Path              | Purpose                                           |
| ------ | ----------------- | ------------------------------------------------- |
| `POST` | `/shorten`        | Create a short code. Body: `{ "longUrl": "…" }`    |
| `GET`  | `/details/{code}` | Destination URL and click count for one code      |
| `GET`  | `/history`        | Links created by the caller's IP address          |
| `GET`  | `/{code}`         | Counts a click and redirects to the interstitial  |

`GET /{code}` is a catch-all, so it is declared last in `serverless.yml` to avoid shadowing the routes above it.

## Pages

| Route       | Page                            |
| ----------- | ------------------------------- |
| `/`         | Shortener (form + recent links) |
| `/go/:code` | Redirect interstitial           |
| `/features` | Features                        |
| `/about`    | About                           |
| `/terms`    | Terms of Use                    |
| `/privacy`  | Privacy                         |
| `*`         | 404                             |

## Structure

```text
backend/
  serverless.yml           Functions, routes, DynamoDB table, rate limits
  src/handlers/            One Lambda per endpoint
  src/utils/dynamo.ts      DynamoDB client, with an in-memory mock for local runs
  src/utils/http.ts        Shared CORS headers and response helpers
frontend/
  src/pages/               One component per route
  src/components/Layout.tsx  Header, content column, footer
  vercel.json              /l/:code rewrite and SPA fallback
```

## License

MIT — built by [Lucas Klein](https://github.com/olucasklein/shortlyfree).
