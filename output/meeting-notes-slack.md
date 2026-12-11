# Requirements: meeting-notes

## Functional requirements

- **FR-001** (high): Students should be able to apply for leave from the app.
  - Source: "students should be able to apply for leave from the app"
- **FR-002** (high): Warden must approve or reject each request.
  - Source: "warden must approve or reject each request"
- **FR-003** (high): Students can raise maintenance complaints with a photo.
  - Source: "students can raise maintenance complaints with a photo"
- **FR-004** (high): Fees will be paid online using razorpay.
  - Source: "fees will be paid online using razorpay"
- **FR-005** (high): Parents should get an SMS when leave is approved.
  - Source: "parents should get an SMS when leave is approved"

## Non functional requirements

- **NFR-001** (high): App must load in under 3 seconds on mobile data.
  - Source: "app must load in under 3 seconds on mobile data"

## Business rules

- **BR-001** (high): A maximum of 2 weekend leaves are allowed per month.
  - Source: "max 2 weekend leaves per month"
- **BR-002** (high): Late fee is rs 100 per day after the 10th.
  - Source: "correction: finance says rs 100 per day, not 50"

## Integrations

- **INT-001** (high): Razorpay integration for online fee payment.
  - Source: "fees will be paid online using razorpay"

## User roles

- **ROLE-001** (high): Students who use the hostel management app.
  - Source: "students should be able to apply for leave from the app"
- **ROLE-002** (high): Warden who approves or rejects leave requests.
  - Source: "warden must approve or reject each request"
- **ROLE-003** (high): Parents who receive an SMS when leave is approved.
  - Source: "parents should get an SMS when leave is approved"

## Assumptions

- **ASM-001** (high): We are assuming every student has a smartphone.
  - Source: "we are assuming every student has a smartphone"

## Dependencies

- **DEP-001** (high): Go live depends on the college sharing the student database.
  - Source: "go live depends on the college sharing the student database"
