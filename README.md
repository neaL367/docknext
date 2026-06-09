This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

### Local Development

```bash
npm run dev
```

Open http://localhost:3000.

### Docker Development

```bash
docker network create my_network  # first time only
docker compose -f compose.dev.yaml up --build
```

Open http://localhost:3000. Hot reload is enabled — edit `app/page.tsx` and see changes instantly.

## Production

### Docker (Nginx - port 8080)

```bash
docker compose -f compose.prod.yaml up docnext-prod-nginx --build
```

### Docker (Node serve - port 3000)

```bash
docker compose -f compose.prod.yaml up docnext-prod-serve --build
```

### Stop

```bash
docker compose -f compose.dev.yaml down
docker compose -f compose.prod.yaml down
```

See [README.Docker.md](./README.Docker.md) for all Docker commands.

## Project Structure

```
docnext/
├── app/              # Next.js app directory (moved into next/)
├── next/             # Next.js source code
│   ├── app/          # Pages and layouts
│   ├── public/       # Static assets
│   ├── package.json  # Dependencies
│   └── next.config.ts
├── dev.Dockerfile            # Dev Dockerfile
├── prod.Dockerfile           # Prod Dockerfile (Nginx)
├── prod.Dockerfile.serve     # Prod Dockerfile (serve)
├── compose.dev.yaml          # Dev compose
└── compose.prod.yaml         # Prod compose
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)
- [Docker + Next.js](https://nextjs.org/docs/app/building-your-application/deploying#docker)
