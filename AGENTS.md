<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Application architecture

- Keep the shared how-to guide in AppShell as a separate, read-only modal; demo navigation never calls transaction functions and instructions distinguish working screens from unfinished flows.

- Keep permissions exclusively in protected user_roles rows, not editable profiles or auth metadata, to prevent privilege escalation.
- Financial writes and status transitions use authenticated PostgreSQL RPCs with row locks and idempotency; browser code never edits balances or settled ledgers.
- Public pages provide the main navigation and signed-out views; private data requests execute only with a verified user and server-side/RPC authorization.
- KYC documents use owner-scoped private storage paths and masked ID references; never expose private storage URLs as public media.
- Support is one account-scoped conversation rendered with AI Elements; Gateway inference stays in an authenticated server streaming boundary.
- The management dashboard is rendered only for accounts whose user_roles include super_admin, and every action goes through a super_admin-checked RPC; the role check in the page is display only.
- Images shown on first load (home banner) are bundled from src/assets and imported directly, so they render on any host the code is deployed to, not only where Lovable asset URLs resolve.
- The dark silver and gold look is scoped to the `.metal` / `.metal-dialog` classes in src/styles.css; its tokens are not global, so the rest of the app keeps its own theme.
- Verification exemptions come from the protected kyc_exempt_emails list applied by a database trigger once the email is confirmed; the app only displays profiles.kyc_exempt and never decides exemption from an email in browser code, which anyone could edit.
- User-to-user wallet credit moves only through the transfer_user_pitaka RPC with a per-submission request id; wallets.reward_balance is a separate balance that no transfer touches.
- Product photos live in the private mart-products bucket under the seller's own folder; mart_products.image_url holds that storage path and /api/product-image/$id serves image bytes after checking listing visibility, because public buckets are blocked and server storage addresses are not browser-accessible.
- AI listing help (suggestProductListing) only drafts text for verified sellers; the seller reviews it and the save is a normal RLS-guarded insert, so AI output never writes to the database on its own.
- Shared files in private buckets (cash-in QR) are handed out as short-lived links by an authenticated server function, never by a storage policy open to every signed-in user.
