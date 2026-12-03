---
title: A CI/CD Pipeline with GitHub Actions and Docker, from Scratch
date: 2026-11-04
readTime: 7
tags: devops, ci-cd, github-actions, docker
description: Build a practical CI/CD pipeline step by step. Run tests on every pull request, build a Docker image and publish it automatically with GitHub Actions.
---

# A CI/CD Pipeline with GitHub Actions and Docker, from Scratch

Continuous integration and delivery sounds heavy, but a useful pipeline fits in one short file. This guide builds one that tests your code, builds a Docker image and publishes it.

## What the pipeline should do

1. On every pull request: install dependencies, run linting and tests
2. On every merge to the main branch: build a Docker image and push it to a registry
3. Keep it fast, so people actually wait for it

## Step 1: A small Dockerfile

A multi-stage build keeps the final image small by leaving the build tools behind.

```
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY package*.json ./
RUN npm ci --omit=dev
USER node
CMD ["node", "dist/server.js"]
```

Copying the package files first lets Docker cache the dependency layer, so rebuilds are quick when only your source changes. Running as the non-root `node` user is a cheap security win.

## Step 2: Test workflow for pull requests

Create `.github/workflows/ci.yml`.

```
name: CI
on:
  pull_request:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
```

The `cache: npm` option stores downloaded packages between runs and noticeably shortens the build.

## Step 3: Build and publish the image

Add a second job that runs only after tests pass and only on the main branch.

```
  publish:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

Tagging with the commit SHA makes every image traceable to the exact code that produced it.

## Good habits

- **Fail fast.** Run quick checks such as linting before slow ones.
- **Never put secrets in the repository.** Use encrypted secrets and the least permissions each job needs.
- **Pin action versions.** Use a version tag, or a commit SHA for sensitive pipelines.
- **Protect the main branch.** Require the CI check to pass before merging.
- **Keep deployments separate.** Publishing an image and releasing it to production are different decisions, so add an approval step for production.

## Wrapping up

Start with tests on pull requests, then add the image build. Once those are reliable, add deployment. A small pipeline that everyone trusts is worth far more than an elaborate one nobody understands.
