# 💳 Subscriptions & Upgrade Workflow: Integration Guide

This guide details the endpoints for managing tenant subscriptions, handling manual payment validations, and processing upgrade requests.

---

## 📡 1. Platform Admin Endpoints (System Admin)
**Namespace**: `/api/v1/platform-admin/subscriptions/`

### A. List All Subscriptions
`GET /api/v1/platform-admin/subscriptions/`
*   **Filters**: `status` (ACTIVE, TRIALING, PAST_DUE, SUSPENDED), `plan` (slug).
*   **Key Fields**: `is_blocked`, `current_period_end`.

### B. Manual Validation & Payment
`POST /api/v1/platform-admin/subscriptions/{uuid}/validate/`
*   **Purpose**: Manually activate a plan and record a payment.
*   **Payload**:
```json
{
  "amount": 49.99,
  "method": "BANK_TRANSFER", // BANK_TRANSFER, CASH, MOBILE_MONEY, OTHER
  "days": 30, // Extension period
  "reference": "TXN-12345",
  "notes": "Verified via bank slip"
}
```

### C. Manage Upgrade Requests
`GET /api/v1/platform-admin/subscriptions/requests/`
*   List all pending and historical plan upgrade requests.

`POST /api/v1/platform-admin/subscriptions/requests/{uuid}/action/`
*   **Payload**:
```json
{
  "action": "APPROVE", // or REJECT
  "notes": "Payment received."
}
```

### D. Payment History
`GET /api/v1/platform-admin/subscriptions/{subscription_uuid}/payments/`
*   Returns historical records of all payments made for this subscription.

---

## 🏢 2. Tenant Endpoints (Business Owner)
**Namespace**: `/api/v1/tenants/subscription/`

### A. View Current Plan
`GET /api/v1/tenants/subscription/current/`
*   Returns the tenant's active plan, status, and expiry date.

### B. Submit Upgrade Request
`POST /api/v1/tenants/subscription/upgrade/`
*   **Payload**:
```json
{
  "plan": "plan-uuid-here"
}
```

---

## 💡 Integration Logic
1.  **Blocking**: If a subscription's `is_blocked` field is `true`, the frontend should show a "Account Suspended" overlay for all tenant users.
2.  **Immediate Access**: Upon `APPROVE` action by an admin, the backend immediately updates the tenant's plan. All users of that tenant will see updated quotas (e.g. product limits) on their next request.
3.  **Audit Logs**: Use the `AuditLog` module to view the history of plan changes for any tenant.
