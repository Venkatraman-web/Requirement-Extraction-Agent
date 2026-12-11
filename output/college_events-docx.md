# Requirements: college_events.docx

## Functional requirements

- **FR-001** (high): A club coordinator can submit an event proposal with title, date, hall, capacity and fee.
  - Source: "A club coordinator can submit an event proposal with title, date, hall, capacity and fee."
- **FR-002** (high): A faculty advisor can approve or reject a proposal and must give a reason when rejecting.
  - Source: "A faculty advisor can approve or reject a proposal and must give a reason when rejecting."
- **FR-003** (high): Only approved events are visible to students.
  - Source: "Only approved events are visible to students."
- **FR-004** (high): Students can search events by name, club or date.
  - Source: "Students can search events by name, club or date."
- **FR-005** (high): Students can register for an event and cancel their registration.
  - Source: "Students can register for an event and cancel their registration."
- **FR-006** (high): The system sends a confirmation email after registration.
  - Source: "The system sends a confirmation email after registration."
- **FR-007** (high): Paid events collect the fee online and generate a receipt.
  - Source: "Paid events collect the fee online and generate a receipt."
- **FR-008** (high): Coordinators mark attendance by scanning the QR code on the student's registration.
  - Source: "Coordinators mark attendance by scanning the QR code on the student's registration."
- **FR-009** (high): Students who attended can download a participation certificate.
  - Source: "Students who attended can download a participation certificate."
- **FR-010** (high): Administrators can export an attendance report as an Excel file.
  - Source: "Administrators can export an attendance report as an Excel file."

## Non functional requirements

- **NFR-001** (high): Event listing pages should load within 3 seconds.
  - Source: "Event listing pages should load within 3 seconds."
- **NFR-002** (high): The system should support 1,500 students registering within the same hour.
  - Source: "The system should support 1,500 students registering within the same hour."
- **NFR-003** (high): The application must work on mobile browsers.
  - Source: "The application must work on mobile browsers."
- **NFR-004** (high): Only the administrator may view payment records of all students.
  - Source: "Only the administrator may view payment records of all students."
- **NFR-005** (high): Data must be backed up daily.
  - Source: "Data must be backed up daily."

## Business rules

- **BR-001** (high): Registration closes 24 hours before the event starts.
  - Source: "Registration closes 24 hours before the event starts"
- **BR-002** (high): Registrations beyond the hall capacity go to a waiting list.
  - Source: "Registrations beyond the hall capacity go to a waiting list"
- **BR-003** (high): The fee is refunded only if the student cancels at least 48 hours before the event.
  - Source: "The fee is refunded only if the student cancels at least 48 hours before the event"
- **BR-004** (high): Two events cannot be approved for the same hall at the same time.
  - Source: "Two events cannot be approved for the same hall at the same time"
- **BR-005** (high): A certificate is issued only to students marked present.
  - Source: "A certificate is issued only to students marked present"

## Integrations

- **INT-001** (high): Students sign in with their college Google accounts.
  - Source: "Students sign in with their college Google accounts."
- **INT-002** (high): Online payments are processed through Razorpay.
  - Source: "Online payments are processed through Razorpay."
- **INT-003** (high): Confirmation emails are sent using the college SMTP server.
  - Source: "Confirmation emails are sent using the college SMTP server."

## User roles

- **ROLE-001** (high): Student: Browses events, registers, pays the fee and downloads certificates
  - Source: "Student | Browses events, registers, pays the fee and downloads certificates"
- **ROLE-002** (high): Club coordinator: Creates event proposals and marks attendance
  - Source: "Club coordinator | Creates event proposals and marks attendance"
- **ROLE-003** (high): Faculty advisor: Approves or rejects event proposals
  - Source: "Faculty advisor | Approves or rejects event proposals"
- **ROLE-004** (high): Administrator: Manages users, halls and reports
  - Source: "Administrator | Manages users, halls and reports"

## Assumptions

- **ASM-001** (high): It is assumed that every student has a college email address.
  - Source: "It is assumed that every student has a college email address."
- **ASM-002** (high): It is assumed that halls have a stable internet connection for QR scanning.
  - Source: "It is assumed that halls have a stable internet connection for QR scanning."

## Dependencies

- **DEP-001** (high): The launch depends on the accounts office completing Razorpay merchant verification.
  - Source: "The launch depends on the accounts office completing Razorpay merchant verification."
- **DEP-002** (high): The hall list and capacities must be provided by the estate office before development of booking begins.
  - Source: "The hall list and capacities must be provided by the estate office before development of booking begins."
