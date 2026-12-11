# Requirements: clinic_meeting_notes.txt

## Functional requirements

- **FR-001** (high): Patients should be able to book, cancel and reschedule appointments from mobile.
  - Source: "patients shud be able to book, cancel and reschedule appts from mobile"
- **FR-002** (high): Front desk must be able to add a walk in patient quickly.
  - Source: "also walk-ins!! front desk must be able to add a walk in patient quickly"
- **FR-003** (high): Front desk can book for patients who do not have smartphones.
  - Source: "for those who dont, front desk books for them"
- **FR-004** (high): The front desk must be able to see today's list on one screen.
  - Source: "Arjun: "I need to see todays list on one screen""
- **FR-005** (high): Doctors can see their own schedule only, while Dr Meera sees everything as admin.
  - Source: "doctors to see their own schedule only. Dr Meera sees everything (she's admin also)"
- **FR-006** (high): Patient registration requires name, phone, and DOB, with email being optional.
  - Source: "patient registration - name, phone, DOB. email optional"
- **FR-007** (high): The system must send a reminder to the patient before the appointment via SMS.
  - Source: "reminder to patient before appt. SMS definitely"
- **FR-008** (high): Patients can cancel up to 4 hours before the appointment, and after that, only the front desk can cancel.
  - Source: "cancel window - changed: Dr Meera now says 4 hours not 2"
- **FR-009** (high): Consultation fee can be paid online at booking or at the desk.
  - Source: "consultation fee to be paid online at booking OR at the desk"
- **FR-010** (high): Receipts must be generated automatically.
  - Source: "receipts must be generated automatically"
- **FR-011** (high): Sunita wants a daily collection report with export to excel.
  - Source: "Sunita wants daily collection report, export to excel"
- **FR-012** (high): Doctors can block leave days, and the system should not allow booking on those days.
  - Source: "doctors can block leave days, system shud not allow booking on those days" **(quote not found, please check)**
- **FR-013** (high): Patients log in using OTP only.
  - Source: "OTP finalised. no passwords for patients"
- **FR-014** (high): Staff log in using email and password.
  - Source: "staff use email + password"
- **FR-015** (high): Only staff who need patient data should see medical notes, and the front desk must not see medical notes.
  - Source: "patient data is sensitive. only staff who need it should see medical notes. front desk must NOT see medical notes"
- **FR-016** (high): The system must maintain an audit log of who changed an appointment and when.
  - Source: "audit - who changed an appointment and when"

## Non functional requirements

- **NFR-001** (high): App must be very fast.
  - Source: "Dr Meera says app must be "very fast""
- **NFR-002** (high): Page load must be under 3 seconds on normal 4G.
  - Source: "page load under 3 sec on normal 4G"
- **NFR-003** (high): The system must not be down during clinic hours from 8am to 9pm.
  - Source: "uptime: clinic open 8am-9pm, system must not be down in those hours"
- **NFR-004** (high): A backup must run every night.
  - Source: "backup every night"
- **NFR-005** (high): Font should be big enough and screens simple so senior citizens do not struggle with small text.
  - Source: "senior citizens struggle with small text. font should be big enough / simple screens"

## Business rules

- **BR-001** (high): No show fees are not refunded, but fees for appointments cancelled in time are fully refunded.
  - Source: "no show - fee not refunded. cancelled in time - full refund"
- **BR-002** (high): Each slot is 15 minutes, except Dr Rao who wants 20 minute slots for his patients.
  - Source: "each slot 15 min. Dr Rao wants 20 min slots for his patients"
- **BR-003** (high): There is a maximum of 30 patients per doctor per day.
  - Source: "max 30 patients per doctor per day"
- **BR-004** (high): Double booking is not allowed.
  - Source: "no double booking!! happened twice last month, very bad"
- **BR-005** (low): Records must be kept for a minimum of 3 years, pending legal confirmation.
  - Source: "keep records minimum 3 years (Sunita: legal said something about this, need to confirm)"
- **BR-006** (high): The system should handle around 200 patients a day, maybe more during flu season.
  - Source: "should handle around 200 patients a day, maybe more during flu season"

## Integrations

- **INT-001** (high): Use Razorpay for online payments.
  - Source: "use Razorpay for online"
- **INT-002** (medium): Payments should go into Tally, pending confirmation if the Tally version supports it.
  - Source: "accounts uses Tally. would be good if payments go into Tally. Sunita to confirm if Tally version supports it"
- **INT-003** (high): Use MSG91 as the SMS vendor.
  - Source: "SMS vendor: going with MSG91 (Imran sent options on mail)"

## User roles

- **ROLE-001** (high): Front desk staff who add walk-ins, view today's list, handle cancellations after the time window, and book for patients without smartphones.
  - Source: "front desk must be able to add a walk in patient quickly"
- **ROLE-002** (high): Doctors who see their own schedule only, block leave days, and have specified slot durations and daily patient limits.
  - Source: "doctors to see their own schedule only. Dr Meera sees everything (she's admin also)"
- **ROLE-003** (high): Clinic head and admin Dr Meera who sees everything, acts as admin, and provides doctor timings.
  - Source: "Dr Meera sees everything (she's admin also)"
- **ROLE-004** (high): Accounts staff Sunita who handles payments, daily collection reports, and Tally/Razorpay integration checks.
  - Source: "Sunita: consultation fee to be paid online at booking OR at the desk"

## Assumptions

- **ASM-001** (high): Patients have smartphones.
  - Source: "we are assuming patients have smartphones. for those who dont, front desk books for them"
- **ASM-002** (high): The clinic will provide one tablet at the desk.
  - Source: "assuming clinic will provide one tablet at the desk"

## Dependencies

- **DEP-001** (high): The project waits for the doctor timings list by Friday.
  - Source: "Dr Meera: "we will give the doctor timings list by Friday, nothing can start without it""
- **DEP-002** (high): The target go live depends on Razorpay account KYC approval.
  - Source: "Sunita: Razorpay account needs KYC approval, applied last week, waiting"
