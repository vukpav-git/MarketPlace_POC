# Relay diagrams

[Archify](https://github.com/tt-a1i/archify) 3.3.5 generated these SVGs from the linked editable JSON. The diagrams show logical runtime responsibilities and two representative flows, with source references pinned to Relay commit `a4398856da97c098f3176b2d45ca6c1ce6b24ef2`.

| Diagram                                 | Editable Archify input                       | Question                                                                                                                   |
| --------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [System architecture](system.svg)       | [system.json](system.json)                   | Where do the browser and seller agent enter the app, which code owns local data, and when does it contact a test provider? |
| [Account and sign-in](account-flow.svg) | [account-flow.json](account-flow.json)       | How does simulated MFA lead to a session for one shared profile?                                                           |
| [Order lifecycle](order-lifecycle.svg)  | [order-lifecycle.json](order-lifecycle.json) | Who can deliver, accept, or cancel, and when does a completed order become reviewable?                                     |

The account sequence shows registered-account registration or sign-in. Direct sign-in defaults to My account. An allowed task continuation can go to a service or workspace route. The lifecycle starts after a local order exists. For behavior introduced after the pinned revision, see [demo sign-in and notifications](../../specs/012-demo-sessions-activity/spec.md) and [live catalog filtering](../../specs/013-live-catalog-search/spec.md). Sandbox reservations and manual review are covered in the [architecture documentation](../architecture.md#commercial-invariants).

## Regenerate on Windows

Use the installed Archify skill and local Chrome or Chromium. The actual Relay repository is local-only. A disposable local clone provides committed source evidence, with an `.invalid` origin used only as a local diagram identity. The diagrams do not contain forge links, and regeneration does not push or fetch application data.

From the Relay repository root, use a fresh evidence and export directory:

```powershell
$archifyInstall = 'C:/path/to/archify'
$relayEvidence = '.data/archify/evidence-repo'
$relayExports = '.data/archify/exports'
New-Item -ItemType Directory -Force '.data/archify', $relayExports | Out-Null
git clone --local --no-checkout . $relayEvidence
git -C $relayEvidence checkout --detach a4398856da97c098f3176b2d45ca6c1ce6b24ef2
git -C $relayEvidence remote set-url origin https://relay-marketplace.invalid/relay.git

$diagramTypes = [ordered]@{
  'system' = 'architecture'
  'account-flow' = 'sequence'
  'order-lifecycle' = 'lifecycle'
}

foreach ($diagramId in $diagramTypes.Keys) {
  $diagramType = $diagramTypes[$diagramId]
  node "$archifyInstall/bin/archify.mjs" finalize $diagramType "docs/diagrams/$diagramId.json" ".data/archify/$diagramId.html" --repo-root $relayEvidence --quality showcase --json
  if ($LASTEXITCODE -ne 0) { throw "Archify validation failed for $diagramId" }
  node "$archifyInstall/bin/export-svg.mjs" ".data/archify/$diagramId.html" "$relayExports/$diagramId.svg" light
  if ($LASTEXITCODE -ne 0) { throw "SVG export failed for $diagramId" }
}
```

Review the new SVGs at README width before replacing the tracked images. Trim trailing spaces and tabs from the generated SVG lines before committing. For a future runtime change, pin the new committed revision and recheck the cited source ranges. Use a new output evidence directory for a browser-gated rerun. Intermediate HTML and receipts remain in ignored local storage.
