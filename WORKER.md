# Connect GitHub Pages to the Sentrobyte API

GitHub Pages serves the website files. The optional Cloudflare Worker handles AI chat and delivers contact enquiries. You can launch the website with WhatsApp alone, then connect either integration later. A deployment on a full Next.js server already includes these same API routes.

## 1. Set the public origins

From the repository root, open `wrangler.api.jsonc`. Set `vars.ALLOWED_ORIGIN` to the exact origin of your Pages website. For a site at `https://example.github.io/sentrobytee/`, enter `https://example.github.io`. For a custom domain, enter its HTTPS origin. The allowlist trusts the entire origin, including sibling projects under the same GitHub account.

For AI, set `AI_BASE_URL` to the HTTPS base URL supplied by an OpenAI-compatible Chat Completions provider, including its path prefix such as `/v1`. Set `AI_MODEL` to an identifier available to your provider account. The API appends `/chat/completions` to the base URL. Leave both values empty to keep AI disabled.

## 2. Deploy the backend from your own account

Install Node.js 22.13 or newer with npm. These commands run from the folder containing `wrangler.api.jsonc`.

```sh
npx wrangler@4 login
npx wrangler@4 deploy --config wrangler.api.jsonc
```

Wrangler prints the Worker URL. Open its `/api/status` path. The JSON fields `ai` and `contact` indicate whether their respective settings are present. Credentials are checked by the provider when a real request is made. [Wrangler deployment options](https://developers.cloudflare.com/workers/wrangler/commands/workers/)

## 3. Receive contact enquiries in your own D1 database

Create a database with the command below. If Wrangler offers to add a binding automatically, decline and use the supplied `ENQUIRIES` example instead. Copy the returned database ID into the commented `d1_databases` block of `wrangler.api.jsonc`, then uncomment the block.

```sh
npx wrangler@4 d1 create sentrobyte-enquiries --config wrangler.api.jsonc
npx wrangler@4 d1 execute sentrobyte-enquiries --remote --file=worker/enquiries.sql --config wrangler.api.jsonc
npx wrangler@4 deploy --config wrangler.api.jsonc
```

With the `ENQUIRIES` binding present and `CONTACT_WEBHOOK_URL` empty, successful form submissions are saved in the `enquiries` table. To read them, sign into the Cloudflare dashboard, open **D1 SQL Database → sentrobyte-enquiries → Console**, and run the following query. Match the `id` against the visitor’s confirmation reference. Inbox access is restricted to your authorized Cloudflare account users. [Cloudflare D1 setup and Console](https://developers.cloudflare.com/d1/get-started/)

```sql
SELECT id, received_at, name, business, email, phone, service, message, preferred
FROM enquiries
ORDER BY received_at DESC
LIMIT 50;
```

## 4. Configure AI and optional webhook delivery

Run the relevant commands below. Enter each value at Wrangler’s hidden prompt. Cloudflare stores these bindings server-side. [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)

```sh
npx wrangler@4 secret put AI_API_KEY --config wrangler.api.jsonc
npx wrangler@4 secret put CONTACT_WEBHOOK_URL --config wrangler.api.jsonc
npx wrangler@4 secret put CONTACT_WEBHOOK_TOKEN --config wrangler.api.jsonc
```

The AI integration uses `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL` together. To route enquiries to an existing CRM or mailbox workflow instead of storing them in D1, supply its HTTPS receiver at `CONTACT_WEBHOOK_URL`. This takes precedence over D1. Set the optional `CONTACT_WEBHOOK_TOKEN` when the receiver supports bearer authentication.

The receiver gets a JSON POST containing `id`, `brand`, `receivedAt`, `name`, `business`, `email`, `phone`, `service`, `message`, and `preferred`. It should acknowledge delivery with a 2xx response containing `{"accepted":true}` once it has durably accepted the enquiry. Any other result displays a delivery error and preserves the visitor’s input. Use a receiver you control that routes the submitted details to your team.

## 5. Point the frontend at the Worker

In your GitHub repository, open **Settings → Secrets and variables → Actions → Variables**. Add the repository variable `NEXT_PUBLIC_API_ORIGIN` with the Worker’s HTTPS origin, for example `https://sentrobyte-api.example.workers.dev`. Omit `/api` and any repository path. Run the Pages workflow again so the site builds with that origin.

Open the published website. The assistant should show the service directory when AI is unconfigured. To check live delivery, use a test enquiry and verify both the onsite reference and the matching reference in D1 or at the webhook receiver. The shared API enforces per-client limits in each Worker isolate. To enforce a deployment-wide traffic policy at scale, configure Cloudflare rate limiting for the two POST routes.

## Local verification

Wrangler can build the backend without an account or deployment.

```sh
npx wrangler@4 deploy --dry-run --config wrangler.api.jsonc --outdir dist/worker-check
npx wrangler@4 dev --local --config wrangler.api.jsonc
```

Open `/api/status` on the local URL printed by Wrangler. Keep test keys in a local, untracked `.env` file in the repository root when exercising the integrations. A default run with empty settings returns `{"ai":false,"contact":false}`.

When using the D1 binding locally, initialize the local table with `npx wrangler@4 d1 execute sentrobyte-enquiries --local --file=worker/enquiries.sql --config wrangler.api.jsonc` before testing the form.
