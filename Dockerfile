FROM node:22-alpine
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --chown=node:node src ./src
# Owner-run provisioning (never run at startup): migrations and the least-privilege role.
COPY --chown=node:node sql ./sql
COPY --chown=node:node scripts/db-provision.mjs ./scripts/db-provision.mjs
# Coolify must supply its selected Git revision as a non-secret build argument.
ARG SOURCE_COMMIT
RUN node -e 'const r=process.env.SOURCE_COMMIT; if(!/^[0-9a-f]{40}$/i.test(r||"")) throw Error("A full SOURCE_COMMIT build argument is required"); require("node:fs").writeFileSync("/app/release-sha",r.toLowerCase(),{mode:0o444})'
LABEL org.opencontainers.image.revision=$SOURCE_COMMIT
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","src/server.mjs"]
