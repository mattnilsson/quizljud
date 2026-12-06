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

- Keep final results in a separate route reachable directly from the last reveal or via optional standings; this avoids forcing standings between questions.
- Join-game validation lives in a browser-safe helper; the join page only opens the example lobby and passes the display name through optional search state, without implying multiplayer or persisting personal data.
- Keep the local question bank (real recordings only, no synthesized test sounds) and progression in a browser-safe helper, with question indices in validated route search state; round length follows available recordings.
- Question recordings use optional audioSrc URLs and browser-native Audio after a user gesture, releasing media on stop/end/unmount; missing URLs use Web Audio synthesis, but failed recordings never substitute misleading sounds.
- Game state (question picks, points, total time) travels in validated route search params, and opponents are derived deterministically from the game seed; this keeps every screen consistent without storage.
- Store only completed results in browser localStorage, validated by a browser-safe helper and deduplicated by game and totals; this provides device-only history without persisting active games or personal data.
- Use manifest-only installability, with browser install prompts when available and manual instructions otherwise; this keeps previews free of app-shell service workers.
- Pause the question timer and stop its audio during abort confirmation, excluding the pause from answer time; this allows canceling without a scoring penalty.
- Bird recordings live as lovable-assets pointers in src/assets/audio (7 s mono MP3 from Wikimedia Commons / Xeno-canto: Koltrast CC BY 4.0 Diana Tudor; Kattuggla CC BY-SA 4.0 Alvaro Ortiz Troncoso XC497317; Gök CC BY-SA 4.0 Benoît Van Hecke XC554785; Bofink CC BY 3.0 Amada44; Talgoxe CC BY-SA 4.0 Benoît Van Hecke XC539309; Kråka CC BY-SA 4.0 Marie-Lan Taÿ Pamart XC482407; Skata CC BY-SA 4.0 Benoît Van Hecke XC537413; Gräsand CC BY-SA 4.0 Marie-Lan Taÿ Pamart XC518422; Trana CC BY-SA 4.0 Pálos Lőrinc XC594758; Gröngöling CC BY-SA 4.0 Benoît Van Hecke XC573514); attribution must stay recorded.
