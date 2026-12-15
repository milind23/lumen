# Lumen — lighting catalogue

Browse lamps by room or category, compare finishes and send an enquiry to a local sales inbox.

The implementation is on [`feature/catalogue`](https://github.com/milind23/lumen/tree/feature/catalogue) for [pull request review](https://github.com/milind23/lumen/pulls). The `main` branch is the starting point for the review.

## Run locally

With Docker Desktop running, clone the implementation branch and start both services.

```sh
git clone --branch feature/catalogue https://github.com/milind23/lumen.git && cd lumen
docker compose up --build
```

Open [Lumen](http://localhost:3000) and [Mailpit](http://localhost:8025). Use fictional contact details for enquiries.

[Setup and walkthrough](https://github.com/milind23/lumen/blob/feature/catalogue/README.md) · [Architecture](https://github.com/milind23/lumen/blob/feature/catalogue/ARCHITECTURE.md) · [Decisions](https://github.com/milind23/lumen/blob/feature/catalogue/DECISIONS.md) · [Testing](https://github.com/milind23/lumen/blob/feature/catalogue/TESTING.md) · [AI usage](https://github.com/milind23/lumen/blob/feature/catalogue/AI_USAGE.md)
