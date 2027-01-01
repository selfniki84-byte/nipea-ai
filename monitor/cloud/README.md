# Private Cloud Run staging

This container is independent of the website. Keep the GitHub monitor, editorial
reviews and delay notice. The staging script cannot start the trial. It creates no
scheduler job, journal, alert, secret, publication role or website deployment.

## First deployment

Use a fresh checkout of reviewed master in the intended Google Cloud Shell
project. Never deploy the application root. Run `bash monitor/cloud/stage.sh check`
first. This lists regional jobs and repositories and stops on an existing service.
Verify the project, billing controls, available quotas and build permissions
before `bash monitor/cloud/stage.sh deploy`. Source deployment can create an
Artifact Registry repository and incur build, image, logging and execution costs.
Use the project’s authorised builder. Do not grant broad roles to the runtime.
Stop on unexpected prompts. A partially created account requires inspection
before retrying. Never delete or repurpose an existing service to retry.

The script stages six tracked files, creates a dedicated runtime identity without
granting project roles and deploys a private, disabled service in London with
0–1 instances, 1 CPU, 512 MiB, concurrency 1 and a 120-second timeout.
Expect anonymous GET /health to return 401 or 403, authenticated GET /health
204 and authenticated POST /poll 409 with the exact body `polling-disabled`.
An HTTP 503 means failure and must stop staging. These are container checks
only. Verify the effective IAM policy, inherited invokers and revision settings.
Keep the service disabled if any check is inconclusive. Do not expose it publicly.

## Separate trial configuration after independent review

- Complete [the source and operator checks](../PILOT.md). Run the full feed and
  instructions through rehearse.mts, verify the rendered evidence, content type,
  age, Last-Modified and size before activation. Source failures hold the slot.
  Failures are terminal for that slot. A Retry-After on a failed response blocks
  later retrievals until expiry if the journal can be written. If storage fails,
  pause the job and reconcile before restarting. No successful signal is sent.
- Restrict invocation to a dedicated Scheduler identity using Cloud Run IAM,
  OIDC with the service origin as audience, and POST /poll. Protect job editing,
  impersonation and force-run permissions. The headers are informational.
  Use cron 23 * * * * UTC. Verify the exact short job ID in an isolated test.
  Restrict retries to the first 30 minutes, with at least 120 seconds between
  attempts. Never test force runs on the trial job.
- Use an isolated private bucket and generation recovery. Scope runtime read,
  create and replacement permissions to shadow.json only. Seed once with a
  generation-zero precondition and the JSON fields version (1), job (short ID),
  start (epoch ms at minute 23 UTC) and rows (empty array). Retain independent
  backups. Test recovery. The service never auto-initialises a missing journal.
- Set SHADOW_JOB, SHADOW_BUCKET and SHADOW_START (the same boundary instant in ISO
  UTC). The first and last of 170 windows bracket 168 measured hours. Stop the job
  after the last boundary. Keep separate journals and checks for every trial.
  Mount a dedicated Healthchecks UUID URL from Secret Manager at
  /secrets/healthchecks/url. Scope access to that secret. Do not log the URL.
- Keep SHADOW_MODE disabled until isolated failure drills, independent silence
  alerts, both operator routes, immediate review notifications, daily summary,
  and cost checks are verified. Only the explicit value trial enables polling.
  This service records review items. It does not send editorial notifications,
  produce the daily digest or check site availability. Configure these separately.
- Writes to shadow.json are spaced by at least 1.1 seconds. One short HTTP
  429 throttle per invocation can retry the same conditional write after a wait.
  A conflict, an ambiguous write or a longer delay stops the invocation.
  Each successful result is stored before its delivery claim. A retry can recover
  the storage generation time if the second write failed. Delivery is at least
  once. A crash after a ping can yield a repeated signal. Reconcile externally
  received pings, alerts and actual acknowledgements against the journal before
  scoring. Do not infer a successful delivery solely from a local timestamp.
  No changes are published. Repeated changes stay open for manual comparison.
- To stop, pause the job, return the service to disabled mode, preserve the
  journal, investigate gaps and use the existing procedure in DRAWS.md.
