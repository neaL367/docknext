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

### Docker (standalone server)

```bash
docker compose -f compose.prod.yaml up docknext-prod --build
```

App available at http://localhost:3000

### Stop

```bash
docker compose -f compose.dev.yaml down
docker compose -f compose.prod.yaml down
```

See [README.Docker.md](./README.Docker.md) for all Docker commands.

## Project Structure

```
docknext/
├── next/                     # Next.js source code
│   ├── app/                  # Pages and layouts
│   ├── public/               # Static assets
│   ├── package.json          # Dependencies
│   └── next.config.ts        # output: "standalone"
├── dev.Dockerfile            # Dev Dockerfile
├── prod.Dockerfile           # Prod Dockerfile (standalone)
├── compose.dev.yaml          # Dev compose
└── compose.prod.yaml         # Prod compose
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)
- [Docker + Next.js](https://nextjs.org/docs/app/building-your-application/deploying#docker)
