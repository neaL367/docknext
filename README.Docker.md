# Docker

## Project Structure

```
docknext/
├── compose.dev.yaml          # Dev compose config
├── compose.prod.yaml         # Prod compose config
├── dev.Dockerfile            # Dev Dockerfile (hot reload)
├── prod.Dockerfile           # Prod Dockerfile (Next.js standalone)
└── next/                     # Next.js source code
```

## Images

| Image | Description |
|-------|-------------|
| `docknext:dev` | Development server with hot reload |
| `docknext:prod` | Production standalone server |

## Development

### Start dev server (with hot reload)

```bash
docker compose -f compose.dev.yaml up --build
```

App available at http://localhost:3000

### Stop dev server

```bash
docker compose -f compose.dev.yaml down
```

### Rebuild dev container

```bash
docker compose -f compose.dev.yaml up --build --force-recreate
```

### View dev logs

```bash
docker compose -f compose.dev.yaml logs -f docknext-dev
```

### Shell into dev container

```bash
docker compose -f compose.dev.yaml exec docknext-dev sh
```

## Production

### Next.js standalone server (port 3000)

```bash
docker compose -f compose.prod.yaml up docknext-prod --build
```

App available at http://localhost:3000

### Stop prod server

```bash
docker compose -f compose.prod.yaml down
```

### Rebuild prod container

```bash
docker compose -f compose.prod.yaml up --build --force-recreate
```

### View prod logs

```bash
docker compose -f compose.prod.yaml logs -f docknext-prod
```

## Utility Commands

### Create external network (required for dev)

```bash
docker network create my_network
```

### Remove all containers and images

```bash
docker compose -f compose.dev.yaml down --rmi all
docker compose -f compose.prod.yaml down --rmi all
```

### Clean Docker build cache

```bash
docker builder prune
```

### Build for different platform (e.g., Linux AMD64 on Mac M1)

```bash
docker compose -f compose.prod.yaml build --platform linux/amd64 docknext-prod
```

### List all docknext images

```bash
docker images docknext
```

### Remove all docknext images

```bash
docker rmi $(docker images docknext -q)
```

## Environment Variables

### Dev

| Variable | Value | Description |
|----------|-------|-------------|
| `NODE_ENV` | `development` | Enables dev mode |
| `WATCHPACK_POLLING` | `true` | Enables file polling for hot reload on Windows Docker |

### Prod

| Variable | Value | Description |
|----------|-------|-------------|
| `NODE_ENV` | `production` | Enables production optimizations |
| `PORT` | `3000` | Server port |
| `HOSTNAME` | `0.0.0.0` | Listen on all interfaces |

## References

- [Docker's Node.js guide](https://docs.docker.com/language/nodejs/)
- [Next.js Docker documentation](https://nextjs.org/docs/app/building-your-application/deploying#docker)
