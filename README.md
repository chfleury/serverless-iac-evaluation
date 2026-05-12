# serverless-iac-evaluation

Evaluation of two IaC tools for deploying an AWS API Gateway HTTP API with a Lambda proxy integration.

## Structure

```
.
├── package.json       # Single root package (SST + Pulumi + TS deps)
├── tsconfig.json      # Compiles src/ → dist/ (used by Pulumi)
├── sst.config.ts      # SST (Ion v3) IaC
├── src/
│   └── handler.ts     # Shared Lambda handler
└── pulumi/
    ├── Pulumi.yaml    # Pulumi project
    ├── index.ts       # Pulumi IaC
    └── tsconfig.json  # Pulumi-specific TS config
```

Both `sst.config.ts` and `pulumi/index.ts` deploy the same architecture:

- **AWS API Gateway HTTP API** (v2)
- **AWS Lambda** function as a proxy integration — all routes forward to the handler
- **IAM Role** with basic execution permissions

---

## Prerequisites

- Node.js 20+
- AWS credentials configured (`aws configure` or environment variables)
- For Pulumi: [Pulumi CLI](https://www.pulumi.com/docs/install/) installed (`brew install pulumi/tap/pulumi`)

```bash
npm install
```

---

## SST (Ion v3)

SST bundles `src/handler.ts` automatically via esbuild — no pre-build step required.

### Deploy

```bash
npm run sst:deploy

# Deploy to a specific stage
npx sst deploy --stage production
```

### Live development (optional)

```bash
npm run sst:dev
```

Live Lambda mode — local code changes reflect instantly without redeploying.

### Tear down

```bash
npm run sst:remove
```

### Output

```
✓  Complete
   url: https://<id>.execute-api.<region>.amazonaws.com
```

---

## Pulumi

Pulumi needs the handler pre-compiled before deploying, since it zips the compiled output.

### Setup

```bash
# 1. Compile the handler
npm run build            # compiles src/handler.ts → dist/handler.js

# 2. Create a stack
pulumi stack init dev --cwd pulumi

# 3. Configure AWS region
pulumi config set aws:region us-east-1 --cwd pulumi
```

You will be prompted to choose a state backend on first `stack init`:
- **Pulumi Cloud** (default, free for personal use) — logs in via browser
- **Local** (no account needed): `pulumi login --local` before `stack init`

### Preview

```bash
npm run pulumi:preview
```

### Deploy

```bash
npm run pulumi:deploy
```

### Output

```
Outputs:
    apiEndpoint: "https://<id>.execute-api.<region>.amazonaws.com"
```

### Tear down

```bash
npm run pulumi:destroy
```

---

## Testing the endpoint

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
| Bundling | Automatic (esbuild) | Manual `npm run build` first |
| State backend | Managed (Ion/Pulumi Cloud) | Pluggable (local, S3, Pulumi Cloud) |
| Config language | TypeScript (SST DSL) | TypeScript (Pulumi SDK) |
| Live dev mode | Yes (`sst dev`) | No |
| AWS abstraction | High-level constructs | Low-level resource primitives |
| IaC entry point | `sst.config.ts` (root) | `pulumi/index.ts` |
