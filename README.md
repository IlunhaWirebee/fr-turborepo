## Overview

This project is structured as a **Turborepo** that can consolidates multiple services and applications, each serving a distinct role in the overall architecture. The applications are located in the `apps/` folder and are designed for seamless interaction with each other, deployed on **Railway.app** from our GitHub repository.

## Key Components

- **Frontend** (`apps/freight-rate`): Built using **Next.js** and **Npm**, the frontend serves the user interface, connecting users to the backend services and providing real-time updates as needed. **freight-rate** includes back-end written on nextjs

Deployments to Railway are automated via GitHub branches, with each environment (dev, staging, production) tied to specific branches in the GitHub repository.

# Git Flow Structure

### Main:

- This is the central branch for development.
- All new features and updates are merged into this branch.

### Release/Stage/{version}:

- A staging branch is created from `main` for each version.
- Used for testing and pre-production verifications.
- After all testing and staging is complete, the `release/stage/{version}` branch is used to create the production branch.

### Release/{version}:

- This branch is created from the corresponding `release/stage/{version}` branch when a version is ready for production.
- This branch represents the production environment and should only include fully tested and production-ready code.

---

## Production Updates with Fix Branch

If a production update or bug fix is required after a version is live, follow these steps:

### Create a Fix Branch:

- A **fix branch** is created from the `release/stage/{version}` branch.
- This ensures that the fix is made using the staging environment code.

### Apply Fix:

- Make the necessary changes and tests within the **fix branch**.

### Merge Fix Branch into Main:

- Once the fix has been completed and tested, merge the **fix branch** into the `main` branch.

### Merge Fix Branch into Stage and Production:

- After the fix is merged into `main`, it is merged back into the `release/stage/{version}` branch.
- Finally, it is merged into the `release/{version}` (production) branch to apply the fix to the live environment.

### Utilities

### Build

To build an app, run the following command:

```
turbo run build --filter=freight-rate
```

### Develop

To develop an apps, run the following command:

```
turbo run dev --filter=freight-rate
```

### Infra Preview

```bash
turbo run infra:preview
```
