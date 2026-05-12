# serverless-iac-evaluation

Evaluation of two IaC tools for deploying an AWS API Gateway HTTP API with a Lambda proxy integration.

## Structure

```
.
├── shared/          # Shared Lambda handler (TypeScript)
├── sst/             # SST (Ion v3) IaC project
└── pulumi/          # Pulumi IaC project
```

Both `sst/` and `pulumi/` deploy the same architecture:

- **AWS API Gateway HTTP API** (v2)
- **AWS Lambda** function as a proxy integration — all routes forward to the handler
- **IAM Role** with basic execution permissions

---

## Prerequisites

- Node.js 20+
- AWS credentials configured (`aws configure` or environment variables)
- For SST: none beyond Node.js — SST manages its own Pulumi runtime internally
- For Pulumi: [Pulumi CLI](https://www.pulumi.com/docs/install/) installed (`brew install pulumi/tap/pulumi`)

---

## Shared Handler

The Lambda handler lives in `shared/src/handler.ts` and is shared by both projects.

**SST** bundles it automatically via esbuild — no pre-build step required.

**Pulumi** requires a manual build step before deploying:

```bash
cd shared
npm install
npm run build
```

This compiles `src/handler.ts` → `dist/handler.js`, which Pulumi packages as the Lambda zip.

---

## SST (Ion v3)

### Setup

```bash
cd sst
npm install
```

### Deploy

```bash
# Deploy to dev stage (your default AWS profile)
npm run deploy

# Deploy to a specific stage
npx sst deploy --stage production
```

### Live development (optional)

```bash
npm run dev
```

This starts SST's live Lambda mode — local code changes reflect instantly without redeploying.

### Tear down

```bash
npm run remove

# or for a specific stage
npx sst remove --stage production
```

### Outputs

After deploy, SST prints the API Gateway URL:

```
✓  Complete
   Api: https://<id>.execute-api.<region>.amazonaws.com
```

---

## Pulumi

### Setup

```bash
# 1. Build the shared handler
cd shared && npm install && npm run build && cd ..

# 2. Install Pulumi dependencies
cd pulumi && npm install
```

### Create a stack

Pulumi uses stacks to represent environments (dev, prod, etc.).

```bash
cd pulumi
pulumi stack init dev
```

You will be prompted to choose a state backend:
- **Pulumi Cloud** (default, free for personal use) — logs in via browser
- **Local** — stores state in `~/.pulumi/` (no account needed): `pulumi login --local`

### Configure AWS region

```bash
pulumi config set aws:region us-east-1
```

### Preview changes

```bash
npm run preview
# or: pulumi preview
```

### Deploy

```bash
npm run deploy
# or: pulumi up
```

### Outputs

```
Outputs:
    apiEndpoint: "https://<id>.execute-api.<region>.amazonaws.com"
```

### Tear down

```bash
npm run destroy
# or: pulumi destroy
```

---

## Testing the endpoint

After deploying either project, send a request to the printed URL:

```bash
curl https://<your-api-id>.execute-api.<region>.amazonaws.com/
```

Expected response:

```json
{
  "message": "Hello from Lambda!",
  "path": "/",
  "method": "GET"
}
```

---

## Key differences

| | SST | Pulumi |
|---|---|---|
| Bundling | Automatic (esbuild) | Manual build step required |
| State backend | Managed (Ion/Pulumi Cloud) | Pluggable (local, S3, Pulumi Cloud) |
| Config language | TypeScript (SST DSL) | TypeScript (Pulumi SDK) |
| Live dev mode | Yes (`sst dev`) | No |
| AWS abstraction | High-level constructs | Low-level resource primitives |
