# Security policy

## Supported versions

Once publicly released, security maintenance is intended to focus on the latest released community version. There is no guaranteed response time or commercial support SLA.

## Reporting a vulnerability

Use GitHub's private vulnerability reporting for this community repository, once enabled by the maintainer. If that option is unavailable, request a private reporting channel without including exploit details in a public issue. Include the affected version, reproduction with synthetic data, impact, and relevant environment. Do not send credentials, real customer data, or sensitive exports. Avoid testing against the production service or other people's data.

## Design boundaries

- No application backend, API credentials, analytics or remote document processing are required by the community edition.
- Imported data is untrusted. QR payloads and local files require validation.
- Local storage and exports are not encrypted by the app. A user with access to the browser profile or device may access them.
- The dev and preview servers are intended for local use only. Do not expose them to the Internet.
- Before releasing: review dependency advisories, licenses, build output, origin isolation, input validation, and manual desktop/mobile behavior.

This policy does not certify the software as vulnerability-free.
