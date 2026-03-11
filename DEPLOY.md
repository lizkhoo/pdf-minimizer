# Deploy to GitHub

## Create the repository

1. Go to https://github.com/new
2. Set repository name: `pdf-minimizer`
3. Set visibility: **Public**
4. Do **not** initialize with README (we already have one)
5. Click **Create repository**

## Push your code

```bash
cd /Users/lizkhoo/Documents/GitHub/pdf-minimizer
git remote add origin https://github.com/lizkhoo/pdf-minimizer.git
git push -u origin main
```

## Deploy to GitHub Pages (optional)

1. In the repo: **Settings** → **Pages**
2. Source: **GitHub Actions**
3. Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deploy.outputs.page_url }}
    steps:
      - uses: actions/deploy-pages@v4
        id: deploy
```
