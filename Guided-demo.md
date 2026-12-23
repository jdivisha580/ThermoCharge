# ThermoCharge | Guided presentation

*Open ThermoCharge.html and click Present demo. Use Next or the arrow keys. After touching a slider, click Next so the arrow keys stop adjusting the slider. The presentation uses fixed examples independent of the lab controls.*

## 0:00 · Charge race

Good morning. Both of these phones have the same battery and both start at 20% charge. One gets twice the current, but it finishes in half the time. If you picked up each phone the moment it reached 100%, which would feel hotter?

*Wait for a prediction. Click Run race. Pause at 60 minutes or drag the time slider to that point.*

The 4 amp phone has finished. The 2 amp phone is only at 60%. I'll freeze the first reading so that we compare both phones at full charge.

*Resume. When both finish, click Next.*

The gap is about five and a half degrees. How did we get those temperatures, and how much can we trust the calculation?

## 0:45 · Energy balance

During charging, lithium ions move into graphite. We model the heat from internal resistance using current squared times resistance. For the 2 amp phone that gives 0.28 watts. Add 0.5 watts from the rest of the phone and we have 0.78 watts of heating.

*Move the slider from 25 to 30 degrees, then above 31.*

At room temperature, no heat escapes. At 30 degrees, 0.70 watts escapes, leaving only 0.08 watts to warm the phone. Above the balance point the phone actually cools while still charging. This slider tests a hypothetical temperature. It doesn't change the initial condition.

We divide the net heating power by the heat capacity and multiply by 60 to get degrees per minute. Now we have the differential equation.

## 1:35 · First step

*Select 10 min first to make the geometry visible. Point to the green curve and orange line.*

The horizontal axis shows time. The vertical axis shows temperature. Imagine placing a ruler along the curve at the starting point. The tilt tells us how quickly the temperature is changing. If I follow that straight line for too long, I miss the bend in the curve.

*Select 2 min for the numbers below. Click Show result for Euler. For Heun and RK4, use Next slope to reveal each trial point and Show result to see the combined step. The purple line is the trial move from the start. Orange shows the slope calculated at the highlighted point. The final dashed line connects the start to the numerical answer.*

Watch the second and third RK4 points. Both are at one minute, but the second estimate changes the temperature we try there. Because the rate depends on temperature, the slope changes too.

At 25 degrees the cooling term is zero. Euler takes the starting slope of 0.2925 and multiplies it by two minutes. We get 25.585 degrees. That's slightly high because heat starts escaping during those two minutes.

Heun uses Euler's estimate to find a second slope and averages the two. RK4 calculates four slopes and gives double weight to each midpoint. Look at the last few digits against the exact answer.

One accurate step is encouraging. Let's check whether the methods behave as expected across the whole charging cycle.

## 2:25 · Convergence

Each pair of bars compares the same solver at two step sizes. Each pair has its own scale. The numbers show maximum absolute error over the whole run.

For an order p method, halving the step should reduce error by roughly two to the power p. That predicts factors of two, four and sixteen.

*Click Halve again. Point to observed order.*

Our measured orders approach one, two and four. RK4 gives the lowest error here, but it needs four slope evaluations per step.

## 3:15 · Heat integral

*Point to the gap between the gold curve and the green trapezoids.*

The vertical axis is watts. Multiplying by seconds gives joules. The curve bends downward, so these straight edges miss a little area. Simpson's rules fit curved polynomials instead. Six intervals let us group samples in panels of either two or three intervals.

*Click Show how each rule fits the curve. Compare the orange line for Trapezoid with the orange parabola for Simpson 1/3. Point to the sample weights.*

These numbers are weights. In Simpson’s one-third rule, the middle sample contributes four times as much as either endpoint. In Simpson’s three-eighths, the two inside samples each get a weight of three. We repeat the same pattern across the charging cycle and add the shaded areas.

*Return to error comparison. Click Double intervals once, then again.*

The trapezoidal error drops by about four each time. The Simpson errors approach a sixteenfold reduction. I sampled the exact temperature here so that errors from the ODE solver don't affect this comparison.

We can also check by conservation of energy. Generated heat minus the increase in stored heat gives about 4,726 joules released into the room.

## 4:15 · Verdict

Doubling the current quadrupled the resistive heating rate. Because charging lasted half as long, the total resistive heat doubled. The final temperature also depends on cooling, which is why we needed the energy balance.

We verified the algorithms against an analytical solution. We haven't validated these illustrative parameters against a measured phone. A next experiment would record temperature and current during real charging, especially when the current tapers near full charge. Thank you.

*Return to lab for questions. Open Battery chemistry to show ion movement or Temperature to change model parameters.*
