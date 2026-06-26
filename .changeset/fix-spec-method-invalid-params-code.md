---
"@modelcontextprotocol/core-internal": patch
---

Map spec-method request schema validation failures to JSON-RPC error `-32602` (InvalidParams) instead of `-32603` (InternalError), per JSON-RPC 2.0.
