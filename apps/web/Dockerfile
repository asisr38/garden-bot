FROM node:22-bookworm-slim AS build
WORKDIR /app

COPY package.json tsconfig.base.json .eslintrc.cjs .prettierrc ./
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN npm install

COPY packages/shared packages/shared
COPY apps/web apps/web
RUN npm run build -w apps/web

FROM node:22-bookworm-slim
WORKDIR /app
COPY --from=build /app/apps/web/dist ./dist
RUN npm install -g serve
EXPOSE 4173
CMD ["serve", "-s", "dist", "-l", "4173"]
