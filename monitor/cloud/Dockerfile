FROM node:24-bookworm-slim
WORKDIR /app
COPY monitor/cloud/service.mjs ./monitor/cloud/
COPY monitor/pilot.ts monitor/sources.ts monitor/snapshot.ts ./monitor/
COPY src/lib/draws.ts ./src/lib/
USER node
CMD ["node", "monitor/cloud/service.mjs"]
