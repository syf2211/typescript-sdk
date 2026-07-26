---
'@modelcontextprotocol/core-internal': patch
---

`notifications/cancelled` now honors `requestId: 0`. The cancel handler previously used a truthiness guard that treated zero as absent, so the first outbound request (which the SDK assigns id `0`) could not be cancelled via the notification path.
