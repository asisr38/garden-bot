FROM node:22-bookworm-slim AS base
WORKDIR /app

COPY package.json tsconfig.base.json .eslintrc.cjs .prettierrc ./
COPY apps/api/package.json apps/api/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN npm install

COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build -w packages/shared && npm run build -w apps/api

WORKDIR /app/apps/api
EXPOSE 4000
CMD ["node", "dist/index.js"]
