---
name: security
description: Input/URL/header security auditing, client-side privacy, and no credentials exposure.
---
# Skill: security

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
5. **Client-side privacy.** Personal immigration inputs stay client-side; zero server storage without explicit consent; prefer client-side calculation plus shareable state/summaries.
