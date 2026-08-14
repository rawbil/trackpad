# Menstrual Cycle
- Runs monthly
### General Explanation
1. Grow an egg
2. Prepare the uterus lining
3. If no pregrancy happens, shed the lining(period)

## Average 28-day cycle
- Day 1 - First day of bleeding
- Day 14 - Ovulation
- Day 28 - Next Period Starts

##
- Day 1-5 = Period(shedding)
- Day 6-13 = Egg developing, lining rebuilding - Follicular phase
- Day 14 - Ovulation (Fertile Season) - egg is released awaiting sperms
- Day 15-28 = Lining maintained (waiting) - If no pregnancy, lining falls, next cycle begins( Luteal phase)

- 

## APP FLOW
### 1. Onboarding
- `Ask user to enter:`

    1. First day of last period
    2. End day(if it has ended)
    3. Usual cycle length
    4. Usual period length
    5. Are your cycles regular?
    6. Do you want to track symptoms, BBT or cervical mucus?

### 2. Save and predict using manual method
### 3. Daily check-in
- `Ask for:`

    1. flow
    2. symptoms
    3. mood
    4. cervical mucus
    5. temperature

### 4. Next cycle starts
- `When the next cycle starts:`

    1. Mark previous cycle as complete
    2. Compute actual cycle_length
    3. Generate next prediction

### 5. Re-compute predictions when:
    1. A new cycle starts
    2. The user edits dates
    3. The user adds strong fertility signals like mucus/BBT/LH

Add a real confidence formula.
Example:

start at 0.4
add points for 3+ completed cycles
add points for low cycle variance
add points for temperature/mucus logs
subtract for missing or conflicting data
Distinguish predicted vs confirmed.
This matters a lot. A BBT rise might confirm ovulation after the fact, while calendar logic only predicts it.

Handle irregular cycles explicitly.
If variance is high, show a date range, not a single confident date.

Use daily logs to refine phase, not just store them.
For example:

egg-white mucus can move fertile-window confidence upward
sustained temperature rise can mark post-ovulation
Add backtesting.
Compare predicted next period vs actual next period and store the error in days. That tells you whether your model is improving.

If cervical mucus is watery or egg_white:
raise fertility confidence around that date

If BBT rises for 3 consecutive days:
mark ovulation as likely passed