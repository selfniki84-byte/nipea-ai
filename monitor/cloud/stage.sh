#!/usr/bin/env bash
# Run from the reviewed repository root in Cloud Shell. Default is read-only.
set -euo pipefail
mode="${1:-check}"
case "$mode" in check|deploy) ;; *) echo "Expected check or deploy" >&2; exit 2;; esac
project="$(gcloud config get-value project)"
[[ "$project" =~ ^[a-z][a-z0-9-]+[a-z0-9]$ ]] || { echo "Select the project first"; exit 1; }
region=europe-west2
service=mapleentry-shadow
account=mapleentry-shadow-run
identity="$account@$project.iam.gserviceaccount.com"
gcp() { gcloud "$@" --project="$project"; }
echo "Target $project / $region / $service"
services="$(gcp run services list --region="$region" --format='value(metadata.name)')"
if grep -Fxq "$service" <<< "$services"; then echo "Existing service, stop and review"; exit 1; fi
gcp scheduler jobs list --location="$region" --format='table(name.basename(),state,schedule)'
gcp artifacts repositories list --location="$region" --format='table(name.basename(),format)'
version="$(git rev-parse HEAD)"
echo "Revision $version"
[[ "$mode" == deploy ]] || { echo "Read-only checks finished. No deployment."; exit 0; }
[[ "$version" == "$(git rev-parse origin/master)" ]] || { echo "Use reviewed master"; exit 1; }
read -rp "Confirm the selected project by typing its ID to build and deploy privately: " confirm
[[ "$confirm" == "$project" ]] || exit 1
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
git archive "$version" monitor/cloud/Dockerfile monitor/cloud/service.mjs monitor/pilot.ts \
  monitor/sources.ts monitor/snapshot.ts src/lib/draws.ts | tar -x -C "$stage"
mv "$stage/monitor/cloud/Dockerfile" "$stage/Dockerfile"
# An existing identity could carry unrelated privileges. Never reuse it silently.
gcp iam service-accounts create "$account" --display-name="MapleEntry shadow runtime"
gcp run deploy "$service" --source="$stage" --region="$region" --service-account="$identity" \
  --no-allow-unauthenticated --invoker-iam-check --min=0 --max=1 --cpu=1 --memory=512Mi \
  --concurrency=1 --timeout=120s --set-env-vars=SHADOW_MODE=disabled
url="$(gcp run services describe "$service" --region="$region" --format='value(status.url)')"
[[ "$url" =~ ^https://[a-z0-9.-]+\.run\.app$ ]] || exit 1
# Never echo the token or store it on disk. Keep it out of command arguments.
private_code() {
  gcloud auth print-identity-token | awk '{print "Authorization: Bearer " $0}' |
    curl --max-time 40 -sS -H @- -o "$stage/probe-body" -w '%{http_code}' -X "$1" "$url/$2"
}
anonymous="$(curl --max-time 40 -sS -o /dev/null -w '%{http_code}' "$url/health")"
echo "Anonymous health $anonymous"
[[ "$anonymous" == 401 || "$anonymous" == 403 ]] || exit 1
health="$(private_code GET health)"
echo "Authenticated health $health"
[[ "$health" == 204 ]] || exit 1
poll="$(private_code POST poll)"
echo "Disabled poll $poll"
if [[ "$poll" != 409 ]] || ! printf %s polling-disabled | cmp -s - "$stage/probe-body"; then
  echo 'Could not verify disabled polling. Stop and inspect the deployed revision.' >&2
  exit 1
fi
echo 'Private staging passed. Polling disabled. No trial started.'
