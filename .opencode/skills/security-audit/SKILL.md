# Skill: security-audit

**Source:** `cloudflare/security-audit-skill` (input/URL/link/header security auditing)  
**Scope:** `.opencode/skills/security-audit/SKILL.md` — local curated copy  
**Load strategy:** Load selectively when touching forms, inputs, links, redirects, headers, or any user-facing surface. Not auto-loaded every turn.

## Purpose
Audit inputs, URLs, links, and headers for common web security issues before code reaches production.

## When to load this skill
- Adding or editing forms, inputs, or search fields
- Rendering user-provided text or links (including shareable state/summaries)
- Setting headers, CSP, or redirects
- Any page that accepts or reflects user input

## Core rules

1. **Audit inputs.** Validate and sanitize all user input; never reflect raw input into HTML without escaping.
2. **Audit URLs/links.** Validate external links; avoid open redirects; use `rel="noopener noreferrer"` on external `_blank` links.
3. **Audit headers.** Set appropriate security headers (CSP, X-Content-Type-Options, X-Frame-Options) where applicable; don't leak internals in error responses.
4. **No secrets in UI.** Never log, paste, or expose `.env*`, `opencode.json`, API keys, or credentials in code, comments, or error messages.
5. **Client-side privacy.** Personal immigration inputs stay client-side; never store on the server without explicit consent.

## Upstream sync / verify
- Confirm the latest `cloudflare/security-audit-skill` audit checklist from the upstream repo.
- Align with AGENTS.md "Coding & Safety Rules" (rule 2: no secrets).
