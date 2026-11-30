# TODO-VERIFY

Facts to confirm with the REACH clinic team before they appear in the app.
Tick an item and note who confirmed it and when, e.g. `- [x] Clinic hours: Tue/Thu 9–4 (RM Y, 2026-12-02)`.
Later, CI will add items it finds in content files automatically.

**Clinic (H, A1)**

_Eligibility (reachmidwives.ca): must live in Toronto; free for eligible clients. Details: accessalliance.ca Non-Insured Clinic page._

- [x] Address and floor: 761 Jane Street, 2nd floor (Access Point on Jane), from reachmidwives.ca, 2026-11-30
- [ ] Nearest TTC routes and stops; entrance
- [x] How to book: no referral; call 416-760-8677 and ask for a midwife (reachmidwives.ca, 2026-11-30)
- [ ] Clinic days and hours; is it still Monday-morning calls? walk-ins?
- [ ] Interpreter availability (phone interpretation; languages; does the patient need to ask ahead?)
- [x] Does: routine pregnancy care, early pregnancy loss management, care for uninsured newborns; does NOT deliver babies (reachmidwives.ca, 2026-11-30)
- [ ] Which in-clinic procedures; rubella/other vaccines given in clinic?
- [ ] Other Access Alliance services and locations (e.g. NP at another site), and eligibility
- [x] Use REACH Midwives branding and design (requested by the clinic team, 2026-11-30)
- [ ] Access Alliance OK with being named in the app?

**Process (A)**
- [ ] Typical time from first call → first visit; from referral → midwife practice acceptance
- [ ] Follow-up interval at REACH (every 2–4 weeks?) and how results are communicated ("we call if abnormal"; 3–5 business days?)
- [ ] Billing letter: exact name; does every LifeLabs/Dynacare/ultrasound clinic accept it; list of locations that know it well
- [ ] Wording: "all tests ordered by REACH are free to you": any exceptions (e.g. NIPT, extra ultrasounds)?
- [ ] How practices contact patients (call/email/unknown number); "take the appointment" wording; what if the patient misses the call
- [ ] What happens when no practice has a spot (late pregnancy, summer/holiday due dates)

**Costs (B)**
- [ ] Scope of Ontario midwifery funding for uninsured clients (visits, labs, US, birth, OB/anaesthesia consults); wording and source (AOM / MOH)
- [ ] Which practices/hospitals have fee agreements, and the amounts (~CAD 1,000/night quoted)
- [ ] Hospital birth cost without a midwife (~CAD 10,000–15,000 quoted)
- [ ] Catchment (primary/secondary by postal code): how to explain it, and does it change fees?
- [ ] "Ontario resident" wording in this context
- [ ] Early pregnancy loss: medication vs. procedure; costs; where funding exists
- [ ] Postpartum contraception: availability and costs
- [ ] Vaccine cost/availability for uninsured (Tdap, flu, COVID-19, RSV)
- [ ] NIPT: current Ontario funded criteria vs. self-pay cost

**Emergency & safety (G)**
- [ ] Health811: available to uninsured callers? Languages?
- [ ] 9-8-8 wording (call/text, languages)
- [ ] Nearest hospitals with L&D for typical REACH patients (addresses, entrances)
- [ ] Each safety resource: number, hours, languages, status requirements: Assaulted Women's Helpline, Toronto shelter Central Intake, Victim Services Toronto, TRCC/MWAR, Women's College SA/DV centre, Talk4Healing, FCJ Refugee Centre, Barbra Schlifer Clinic
- [ ] "Help is available regardless of immigration status": confirm per service

**Finder (E)**
- [ ] West End Midwives ↔ Humber River; Parkdale Queen West CHC ↔ St. Joseph's; Mount Sinai MFM; St. Michael's high-risk: confirm affiliations, catchments, languages, uninsured acceptance, referral route
- [ ] Other midwife practices / CHCs that take uninsured clients

**Forms (C)**
- [ ] **Get the clinic's own intake forms** (paper/EMR), so the guided form follows them question by question and in the same order
- [ ] Exact fields the clinic intake needs; field order to match the EMR
- [ ] **Can patients send the form to the clinic securely?** Ask the clinic/privacy officer: is there an approved channel (EMR patient portal, secure upload, PHIPA-compliant form service)? Until then: print, save on the phone, show the screen or the QR (PLAN §7, phase 3)
- [ ] Which ethnic-background options the genetic-screen lab uses
- [ ] Text of the non-OHIP agreement and the records-consent form (for plain-language explanation)
- [ ] EMR used, and whether pasting text into it is acceptable
- [ ] Review the MVP form questions in `content/forms/intake.en.json` (contact, pregnancy, past pregnancies, health/uterine surgery, medicines/allergies); then set `status: live`
- [ ] "Health coverage" question (none / IFHP / private / unsure): useful, or remove?
- [ ] Do staff have a phone at reception to scan the QR (staff decoder at `/staff/scan/`)? Privacy officer sign-off on the decoder (PLAN §7)

**What to bring (D)**
- [ ] Which ID the clinic asks for; is ID required at all?
- [ ] Is proof of Toronto address needed, and what counts?
- [ ] Does the patient need to ask ahead for an interpreter?

**Costs page (B)**: every `:todo` in `content/pages/en/costs/index.md` (hospital fees, NIPT, vaccines, pharmacy, what to do with a bill)

**Clinical content (F)**: every page gets clinical review. The items flagged in the brief: results wording, NT/genetic screen timing and logistics, GDM test fasting instructions, kick-count wording, iron dosing advice, food-safety list (Health Canada), activity (Canadian guideline), vaccines (current NACI/PHO).
