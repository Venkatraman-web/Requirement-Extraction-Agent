# Requirements: parking_system.pdf

## Functional requirements

- **FR-001** (high): Drivers can see the number of free slots in each lot.
  - Source: "Drivers can see the number of free slots in each lot."
- **FR-002** (high): Drivers can reserve a slot for a chosen date and time.
  - Source: "Drivers can reserve a slot for a chosen date and time."
- **FR-003** (high): The system reads the number plate at the entry gate and opens the barrier for a valid reservation.
  - Source: "The system reads the number plate at the entry gate and opens the barrier for a valid reservation."
- **FR-004** (high): Attendants can register a walk-in vehicle by entering its plate number.
  - Source: "Attendants can register a walk-in vehicle by entering its plate number."
- **FR-005** (high): Drivers receive a digital receipt after payment.
  - Source: "Drivers receive a digital receipt after payment."
- **FR-006** (high): Lot managers can change hourly tariffs.
  - Source: "Lot managers can change hourly tariffs."
- **FR-007** (high): Lot managers can view a daily revenue report for each lot.
  - Source: "Lot managers can view a daily revenue report for each lot."
- **FR-008** (high): Drivers reserve slots and pay.
  - Source: "Drivers reserve slots and pay."
- **FR-009** (high): Attendants check vehicles in and out and handle walk-ins.
  - Source: "Attendants check vehicles in and out and handle walk-ins."
- **FR-010** (high): Lot managers set tariffs and view revenue.
  - Source: "Lot managers set tariffs and view revenue."
- **FR-011** (high): A system administrator manages accounts.
  - Source: "A system administrator manages accounts."

## Non functional requirements

- **NFR-001** (high): The barrier must open within 2 seconds of reading a valid plate.
  - Source: "The barrier must open within 2 seconds of reading a valid plate."
- **NFR-002** (high): The system must be available 99.5 percent of the time.
  - Source: "The system must be available 99.5 percent of the time."
- **NFR-003** (high): Gates must keep working for up to 4 hours if the internet connection fails.
  - Source: "Gates must keep working for up to 4 hours if the internet connection fails."
- **NFR-004** (high): Number plate images must be deleted after 30 days.
  - Source: "Number plate images must be deleted after 30 days."
- **NFR-005** (high): All payment traffic must be encrypted.
  - Source: "All payment traffic must be encrypted."

## Business rules

- **BR-001** (high): The first 15 minutes are free.
  - Source: "In the review meeting the grace period was changed from 10 minutes to 15 minutes."
- **BR-002** (high): A reservation is released if the driver does not arrive within 30 minutes.
  - Source: "A reservation is released if the driver does not arrive within 30 minutes"
- **BR-003** (high): Overstay is charged at 1.5 times the hourly tariff.
  - Source: "Overstay is charged at 1.5 times the hourly tariff"
- **BR-004** (high): A driver can hold at most 2 active reservations.
  - Source: "A driver can hold at most 2 active reservations"
- **BR-005** (high): A lost ticket is charged the full day rate.
  - Source: "A lost ticket is charged the full day rate"

## Integrations

- **INT-001** (high): Payments use the Paytm payment gateway.
  - Source: "Payments use the Paytm payment gateway."
- **INT-002** (high): SMS alerts are sent through Twilio.
  - Source: "SMS alerts are sent through Twilio."
- **INT-003** (high): Entry and exit cameras from the existing vendor provide plate images.
  - Source: "Entry and exit cameras from the existing vendor provide plate images."

## User roles

- **ROLE-001** (high): Drivers reserve slots and pay.
  - Source: "Drivers reserve slots and pay."
- **ROLE-002** (high): Attendants check vehicles in and out and handle walk-ins.
  - Source: "Attendants check vehicles in and out and handle walk-ins."
- **ROLE-003** (high): Lot managers set tariffs and view revenue.
  - Source: "Lot managers set tariffs and view revenue."
- **ROLE-004** (high): A system administrator manages accounts.
  - Source: "A system administrator manages accounts."

## Assumptions

- **ASM-001** (high): Number plates follow the standard Indian format.
  - Source: "We assume that number plates follow the standard Indian format."
- **ASM-002** (high): Each lot has mains power at both gates.
  - Source: "We assume each lot has mains power at both gates."

## Dependencies

- **DEP-001** (high): Development of gate control depends on the camera vendor sharing its interface documentation.
  - Source: "Development of gate control depends on the camera vendor sharing its interface documentation."
- **DEP-002** (high): Go-live depends on approval of the revised tariffs by the city authority.
  - Source: "Go-live depends on approval of the revised tariffs by the city authority."
