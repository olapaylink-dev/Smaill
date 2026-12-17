# SMAILL

## Product Traceability and Lifecycle Management System

### 1. Introduction

Smaill is a product traceability and lifecycle management platform designed to improve product authenticity, accountability, custody tracking and transaction visibility throughout a product's lifecycle.

The platform is designed to help manufacturers, distributors, retailers, businesses and consumers establish trust in products by making it possible to track products from their creation to their final consumption or sale.

Smaill is being developed around a mobile-first approach, with an existing Flutter Android MVP and a planned web-based management platform.

### 2. Project Vision

The vision of Smaill is to establish a reliable product identity and traceability system where every registered product has a verifiable identity and an accountable lifecycle history.

The system aims to:

- Establish unique identities for products.
- Track product movement and custody.
- Verify product authenticity.
- Detect duplicated or cloned product identities.
- Prevent the sale of recalled, expired or seized products.
- Maintain a verifiable record of product transactions.
- Improve transparency across the supply chain.

### 3. Product Lifecycle

Smaill uses a structured lifecycle model to represent the different stages of a product.

The primary lifecycle sequence consists of four stages:

ALPHA: MINTED
|
v
BETA: IN_CUSTODY
|
v
BETA: PENDING_SALE
|
v
OMEGA: CONSUMED / SOLD

#### Lifecycle States

1. ALPHA – MINTED

The product identity is created and registered in the system.

2. BETA – IN_CUSTODY

The product has entered the custody of an authorized participant or organization.

3. BETA – PENDING_SALE

The product is available for a legitimate sale transaction.

4. OMEGA – CONSUMED / SOLD

The product has completed its normal commercial lifecycle and is no longer available for another sale.

#### Exceptional Lifecycle States

Smaill also defines global override states that can affect a product regardless of its normal lifecycle stage.

- RECALLED: The product has been recalled and must not be sold.
- EXPIRED: The product has passed its permitted validity period and must not be sold.
- SEIZED: The product has been restricted by an authorized authority and must not be sold.

These states are intended to block point-of-sale transactions and trigger appropriate alerts when the product is scanned.

#### Clone Detection

CLONE_DETECTED is an alert condition associated with suspected duplication or unauthorized reuse of a product identity.

When a previously consumed or sold product identity is presented again, the system can identify the suspicious activity and generate an alert for investigation.

### 4. Core Features

The Smaill platform is designed to support the following capabilities:

- Product registration and unique identity generation.
- Product lifecycle management.
- Product authenticity verification.
- QR-code-based product identification and scanning.
- Product custody and ownership tracking.
- Product sale and transaction validation.
- Expiry and recall management.
- Clone detection and suspicious activity alerts.
- Role-based access control.
- Product history and audit trails.
- Business and organizational management.
- Supply-chain traceability.

Feature availability depends on the implementation stage of each module.

### 5. Application Architecture

Smaill is intended to operate through a shared backend and business-rule architecture.

The existing Flutter Android application will remain an important part of the platform.

A complementary web application is planned to provide broader management, administration, reporting and business functionality.

The intended architecture consists of:

MOBILE APPLICATION
Flutter / Android
|
|
v
SHARED BACKEND / API
|
+-------------------+
\|                   |
v                   v
WEB APPLICATION        DATABASE
Management             Centralized
and Administration     Product Records

Both mobile and web clients are intended to use the same authoritative backend for product identities, lifecycle transitions, custody records, transactions and business rules.

This approach avoids maintaining separate lifecycle logic in different applications.

### 6. Technology Stack

#### Existing Mobile Application

- Flutter
- Dart
- Android

#### Planned Web Application

- Next.js
- TypeScript
- React

#### Backend and Data Layer

The backend and database technologies will be documented according to the existing implementation and subsequent architectural decisions.

The intended backend will provide:

- Authentication and authorization.
- Product identity management.
- Lifecycle validation.
- Custody management.
- Transaction processing.
- Notifications and alerts.
- Audit and traceability records.

### 7. Security and Data Integrity

Product traceability requires reliable identity management and controlled access to sensitive operations.

The planned security model includes:

- Authentication for system users.
- Role-based access control.
- Authorized lifecycle transitions.
- Transaction validation.
- Protection against unauthorized product identity reuse.
- Audit trails for important operations.
- Centralized enforcement of product lifecycle rules.

### 8. Development Roadmap

The project is intended to evolve through the following development stages.

PHASE 1 – MOBILE MVP

- Flutter Android application.
- Initial product identification and scanning capabilities.
- Foundation for product traceability.

PHASE 2 – CENTRALIZED BACKEND

- Shared product identity management.
- Lifecycle state management.
- Custody and transaction records.
- Centralized business rules.

PHASE 3 – WEB MANAGEMENT PLATFORM

- Business and organization management.
- Product administration.
- Custody management.
- Transaction management.
- Reporting and administrative dashboards.

PHASE 4 – ADVANCED TRACEABILITY

- Clone detection.
- Recalled, expired and seized product enforcement.
- Advanced alerts and notifications.
- Expanded audit and reporting capabilities.

PHASE 5 – ECOSYSTEM INTEGRATION

- Point-of-sale integrations.
- Accounting and ERP integrations.
- Additional business and supply-chain integrations.

### 9. Project Status

Smaill has an existing Flutter Android MVP.

The broader product traceability and lifecycle management ecosystem is intended to build on that foundation.

The web management platform and additional capabilities are part of the planned development direction and should be marked as implemented only when completed.

### 10. Project Objectives

Smaill aims to contribute to a more transparent and accountable product ecosystem by connecting product identity, custody, authenticity and transaction history within one traceability platform.

The long-term objective is to make product verification and lifecycle accountability accessible to businesses, supply-chain participants and consumers.

### 11. License

License: To be determined.

---

Smaill – Product Identity. Traceability. Accountability.
