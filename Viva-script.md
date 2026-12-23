# ThermoCharge | Five-minute presentation script

*Use the 2 A trial throughout. The directions in italics are for you. Pause after the opening question and give the audience time to read the error table.*

## 0:00–0:35 | Start here

Good morning. Suppose two identical phones are at 20% charge. I plug one into a 2 amp charger and the other into a 4 amp charger. The second phone finishes in half the time. Which phone ends up hotter?

I built this experiment to answer two questions. How accurately can we predict the temperature at each moment? And how much heat escapes to the room over the whole charging cycle?

## 0:35–1:05 | Battery chemistry

*Switch between Charging and Discharging, then return to Charging.*

Watch the two paths. During charging, lithium ions cross the electrolyte toward the graphite. Electrons reach the graphite through the external circuit. During discharge, both directions reverse.

For the temperature calculation, I represent the cell’s internal losses using an effective resistance. The resistive heating rate is current squared times resistance. So doubling the current quadruples that part of the heating rate. But the phone also loses heat while it charges.

## 1:05–1:40 | Start here → Test 2 A → Temperature

*Let the phone animate briefly. Point to the two equations above the controls.*

The left side shows the general energy balance. The right side shows exactly what the three solvers are solving with these settings.

At 2 amps, the battery generates 0.28 watts of resistive heat. Phone use adds another 0.5 watts. We start at room temperature, so initially no heat escapes. As the phone warms, the temperature difference grows, more heat escapes and the curve flattens.

The factor of 60 converts the temperature rate from degrees per second to degrees per minute.

## 1:40–2:50 | Temperature → Solver comparison

*Keep the time step at 2 minutes.*

At the start, T is 25 degrees, so the cooling term vanishes. That leaves an initial slope of 0.2925 degrees per minute. Euler takes that slope for two minutes. Adding twice 0.2925 to 25 gives 25.585 degrees.

Heun starts with that same prediction, calculates a second slope there and averages the two slopes. RK4 evaluates four slopes, including two midpoint estimates, and combines them using weights of one, two, two and one.

The exact temperature after two minutes is about 25.5553 degrees. Euler overshoots because cooling has already started during that first step.

*Point to Max error. Change the time step from 2 minutes to 1 minute.*

The curves almost overlap, so the table tells us more than the graph. Euler’s maximum error drops from about 0.113 degrees to 0.055. Heun’s drops by a factor of about four and RK4’s by about sixteen. This agrees with their global orders of one, two and four. RK4 gives the smallest error here, at the cost of four slope evaluations per step.

## 2:50–3:55 | Heat integral

*Start at six intervals. Point to the upper limit and the shaded area.*

Now the question changes. The height of this curve is heat flow in watts. Its area over 7,200 seconds gives energy in joules.

The trapezoidal rule joins samples with straight lines. Simpson’s one-third fits a parabola across two intervals. Simpson’s three-eighths fits a cubic across three. Six is the smallest interval count that works for both Simpson rules.

I use the analytical temperature to generate the samples here so the error table measures only the integration error.

*Move from six to twelve intervals.*

The trapezoidal error falls from about 80 to 20 joules. Simpson’s one-third goes from about 5.3 joules to 0.36. We can check the answer independently by subtracting the heat stored in the phone from the heat generated. About 4,726 joules reach the room.

## 3:55–4:40 | Start here → Reveal both temperatures

The 2 amp phone finishes at 30.56 degrees Celsius. The 4 amp phone finishes at 36.08 degrees. So the faster phone finishes hotter in this model, even though it charges for only half as long.

The main numerical result is that reducing the step size changes the error at a predictable rate. That gives us a stronger check than simply seeing the curves overlap.

We verified our calculations against an analytical solution. The inputs are illustrative, and a real phone usually reduces current near full charge. My next step would be to compare the model with measured temperature and current data. Thank you.

## Backup notes for questions

- Why 120 minutes? The battery needs 80% of 5 Ah, or 4 Ah. At 2 A that takes two hours.
- Why is the final error smaller than the maximum error? As the temperature approaches equilibrium, the slope approaches zero and earlier errors decay.
- What is the exact solution? T(t) = 25 + (0.78/0.14)[1 − exp(−0.0525t)] for t in minutes.
- How do you check the energy? 0.78 × 7200 − 160 × (30.56119773 − 25) = 4726.21 J.
- Which code should I be ready to explain? In model.js, phone converts units, solve advances the ODE, heatArea generates exact samples and integrate applies the three quadrature rules.
