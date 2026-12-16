# Notification engine — development only

Resend drafts: lootstop-order-confirmed, lootstop-payment-confirmed, lootstop-shipped, lootstop-delivered, lootstop-cancelled, lootstop-refunded. ORDER_ID is required; shipped also requires CARRIER and TRACKING_NUMBER. Do not publish or send until approved sandbox integration tests.

## Event contract
- Enqueue order/payment events only after verified paid order commit. Prefer one combined customer message unless separate receipts are explicitly desired.
- Enqueue shipped/delivered only on committed status transitions; cancellation only on committed cancellation; refund only on verified successful refund, not a request.
- Deduplicate using a stable event key (order ID plus event type and transition/refund identifier).
- Use a transactional D1 outbox in the same batch as the business transition.
- Keep customer addresses out of logs. Resolve recipient from authoritative order data, not browser input.
- Sandbox sends must use an explicitly configured test recipient; fail closed otherwise. Never send sandbox notifications to order customer addresses.
- Use a restricted Resend sending key stored as a Worker secret. Never expose it in frontend code.
- Claim jobs atomically with a lease; retry transient failures with bounded backoff. Use a stable Resend idempotency key and reconcile ambiguous outcomes before retrying beyond provider retention.
- Mark sent only after provider acceptance; acceptance does not prove delivery.
- No live sending, template publication, or Worker deployment in this branch.

## Verification gates
Duplicate events, concurrent claims, expired leases, invalid recipients, missing variables, provider timeouts, rate limits, permanent errors, sandbox recipient override, and recovery after acceptance but before D1 update. All must pass before launch.
