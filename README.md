# Hyelakumi Z. Musa — AI Research Portal

A responsive frontend prototype for a research assistant portal.

## Features

- Subscription plan selection and an invitation-code access screen
- Research prompt suggestions and a 40,000-character counter
- Local image preview, browser speech input, and read-aloud controls
- Sample findings and an image-prompt preview

## Prototype limitations

This is a static frontend. It does not process payments, call an AI service, analyze uploaded images, or generate images. The invitation code and its 90-day window are implemented in browser storage and are not secure access control. Do not use the client-side invitation check to protect paid content.

To support real users, connect a payment provider and AI/image services through a backend, then enforce subscriptions and invitation expiry server-side. Never put payment credentials or private bank details in this public repository.

## Run locally

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.
