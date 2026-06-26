---
'@modelcontextprotocol/core-internal': patch
---

Fix spec-method dispatch-time schema validation failures to return JSON-RPC `-32602` (Invalid params) instead of `-32603` (Internal error).
