# Docker

## Project Structure

```
docknext/
├── compose.dev.yaml          # Dev compose config
├── compose.prod.yaml         # Prod compose config
├── dev.Dockerfile            # Dev Dockerfile (hot reload)
├── prod.Dockerfile           # Prod Dockerfile (Nginx static export)
├── prod.Dockerfile.serve     # Prod Dockerfile (Node serve)
└── next/                     # Next.js source code
```

## Images

| Image | Description |
|-------|-------------|
| `docknext:dev` | Development server with hot reload |
| `docknext:prod-nginx` | Production static export served by Nginx |
| `docknext:prod-serve` | Production static export served by Node serve |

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

### Nginx static export (port 8080)

```bash
docker compose -f compose.prod.yaml up docknext-prod-nginx --build
```

App available at http://localhost:8080

### Node serve (port 3000)

```bash
docker compose -f compose.prod.yaml up docknext-prod-serve --build
```

App available at http://localhost:3000

### Run both prod services

```bash
docker compose -f compose.prod.yaml up --build
```

### Stop prod services

```bash
docker compose -f compose.prod.yaml down
```

### Rebuild prod containers

```bash
docker compose -f compose.prod.yaml up --build --force-recreate
```

### View prod logs

```bash
# Nginx variant
docker compose -f compose.prod.yaml logs -f docknext-prod-nginx

# Serve variant
docker compose -f compose.prod.yaml logs -f docknext-prod-serve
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
docker compose -f compose.prod.yaml build --platform linux/amd64 docknext-prod-nginx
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
| `PORT` | `3000` | Port for serve variant |

## References

- [Docker's Node.js guide](https://docs.docker.com/language/nodejs/)
- [Next.js Docker documentation](https://nextjs.org/docs/app/building-your-application/deploying#docker)
