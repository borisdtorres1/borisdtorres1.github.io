(() => {
  'use strict';

  const definitions = {
  "index-word": {
    "title": "w: Which Word?",
    "origin": null,
    "meaning": "The subscript w identifies the word being scored. In f_w it selects that word’s frequency, and in s_w it selects the score for the same word.",
    "calculation": "For example, choosing the word “payment” means using its lookup frequency and calculating its word score."
  },
  "index-task": {
    "title": "t: Which Task?",
    "origin": null,
    "meaning": "The subscript t identifies one task statement. T_t is that task’s mean score, and K_t is the number of retained word occurrences in that task.",
    "calculation": "Each O*NET task statement is scored separately before its score is averaged with the other tasks for the occupation."
  },
  "index-occurrence": {
    "title": "k: Which Word Occurrence?",
    "origin": null,
    "meaning": "The index k identifies a retained word occurrence within a task. The sum runs from k = 1 through k = K_t.",
    "calculation": "In the cashier example, k = 1 is “receive,” k = 2 is “payment,” and so on. A repeated word occurrence counts again."
  },
  "index-occupation": {
    "title": "j: Which Occupation?",
    "origin": null,
    "meaning": "The subscript j identifies one six-digit SOC occupation in the final sample. Its expertise, wage, and unexplained wage component all use the same j.",
    "calculation": "There is one regression observation per SOC occupation. The baseline contains 752 occupations."
  },
  "subscript-score": {
    "title": "Q: Which Variable’s Spread?",
    "origin": null,
    "meaning": "The Q in the subscript of σ_Q identifies the variable whose standard deviation is being calculated: the raw occupation score Q.",
    "calculation": "This is the sample standard deviation of raw scores across occupations, rather than the standard deviation of wages."
  },
  "log-base": {
    "title": "10: The Logarithm’s Base",
    "origin": null,
    "meaning": "The subscript 10 means a base-10 logarithm. log₁₀(10) = 1 and log₁₀(100) = 2.",
    "calculation": "A tenfold increase in f_w + 1 adds one to the logarithm. The outside multiplier then turns that into ten score points."
  },
  "score-multiplier": {
    "title": "Why Multiply by 10?",
    "origin": null,
    "meaning": "Multiplying by 10 sets the score’s units. A one-unit difference on the base-10 log scale becomes a ten-point difference on the score scale.",
    "calculation": "It is a fixed scaling choice in the class lookup, rather than a coefficient estimated from wages."
  },
  "frequency-offset": {
    "title": "Why Add 1 to Frequency?",
    "origin": null,
    "meaning": "Adding 1 makes the quantity inside the logarithm positive even when frequency is zero. log₁₀(0 + 1) = 0, while log₁₀(0) is undefined.",
    "calculation": "The +1 also changes distances between low-frequency words, so it is part of the score construction, not simply a change of units. Unmatched words still follow the separate score-of-35 rule."
  },
  "score-offset": {
    "title": "Why Add 4?",
    "origin": null,
    "meaning": "Adding 4 moves the log-frequency scale upward before multiplying by 10. It therefore adds 40 points to every score calculated by this formula.",
    "calculation": "This sets the starting level of the class lookup scale. For a frequency of zero, the complete formula gives 10 × (log₁₀(1) + 4) = 40. The constant is not estimated from the wage data."
  },
  "sum-start": {
    "title": "1: Where the Sum Starts",
    "origin": null,
    "meaning": "The sum starts at the first retained word occurrence, k = 1, and continues through the last occurrence, k = K_t.",
    "calculation": "This 1 is a counting starting point. K_t tells the calculation how many word occurrences to include."
  },
  "word-score": {
    "title": "Word Frequency Score",
    "meaning": "A higher score means a word is more frequent in the SUBTLEX reference. Lower scores point toward rarer vocabulary.",
    "origin": 1,
    "calculation": ""
  },
  "frequency": {
    "title": "Frequency per Million Words",
    "meaning": "The word frequency reported by SUBTLEX, expressed per million words.",
    "origin": null,
    "calculation": ""
  },
  "task-score": {
    "title": "Mean Task Score",
    "meaning": "The average frequency score of the retained word occurrences in a task.",
    "origin": 2,
    "calculation": ""
  },
  "word-count": {
    "title": "Number of Retained Words",
    "meaning": "The number of word occurrences kept in the cleaned task. Repeated occurrences count again.",
    "origin": null,
    "calculation": ""
  },
  "raw-score": {
    "title": "Raw Occupation Score",
    "meaning": "The task-frequency score after averaging tasks within titles and titles within a SOC occupation.",
    "origin": 3,
    "calculation": ""
  },
  "expertise": {
    "title": "Standardized Expertise",
    "meaning": "The raw occupation score, centered and scaled using the final sample, then reversed so higher means more specialized vocabulary.",
    "origin": 3,
    "calculation": ""
  },
  "score-sd": {
    "title": "Sample Standard Deviation",
    "meaning": "The unweighted sample standard deviation of raw scores across the final SOC sample, using n minus 1 in its denominator.",
    "origin": null,
    "calculation": ""
  },
  "wage": {
    "title": "Occupation Mean Wage",
    "meaning": "Published mean hourly wage, or annual mean pay divided by 2,080 when an hourly mean is unavailable.",
    "origin": 4,
    "calculation": ""
  },
  "log-wage": {
    "title": "Log Mean Wage",
    "meaning": "The natural log of the occupation mean wage. It compresses large wage values and expresses proportional wage differences on an additive scale.",
    "origin": 4,
    "calculation": "For example, doubling pay from $10 to $20 or from $20 to $40 adds the same amount to log wages: ln(2). A fitted log-wage difference can be converted to a percentage using 100 × (exp(β) − 1)."
  },
  "intercept": {
    "title": "Starting Wage Level",
    "meaning": "The fitted log wage when standardized expertise is zero, meaning expertise is at the sample average.",
    "origin": 5,
    "calculation": "Estimated together with the expertise coefficient using the occupation data."
  },
  "slope": {
    "title": "Expertise–Wage Slope",
    "meaning": "The fitted log-wage difference associated with one standard deviation more measured expertise.",
    "origin": 5,
    "calculation": "Estimated from the data. It describes an association, not a causal return to changing a worker’s expertise."
  },
  "error": {
    "title": "Unexplained Wage Variation",
    "meaning": "Differences in log wages that the bivariate relationship does not explain.",
    "origin": null,
    "calculation": ""
  },
  "natural-log": {
    "title": "Why Use the Natural Log?",
    "origin": 4,
    "meaning": "The natural log compresses the wage scale and makes proportional differences easier to compare.",
    "calculation": "Doubling pay from $10 to $20 or from $20 to $40 adds ln(2) to log wages. A regression coefficient in log points converts to a percentage as 100 × (exp(β) − 1)."
  },
  "reverse-sign": {
    "title": "Why the Minus Sign?",
    "origin": 3,
    "meaning": "The raw frequency score is lower for less common vocabulary. The minus sign reverses that direction so higher final scores mean greater measured expertise.",
    "calculation": "Standardizing alone changes the units but keeps the direction. Multiplying by −1 is what reverses the scale."
  },
  "mean-score": {
    "title": "Average Raw Occupation Score",
    "origin": 3,
    "meaning": "The unweighted average raw score across the final SOC occupation sample.",
    "calculation": "Subtracting this mean centers the expertise measure at zero before dividing by the sample standard deviation and reversing its sign."
  }
};

  Object.assign(definitions, {"estimated-intercept": {"title": "Estimated Intercept: α̂", "meaning": "The intercept estimated by the selected model. It is the fitted log wage at zero standardized expertise.", "origin": null, "calculation": ""}, "estimated-slope": {"title": "Estimated Expertise Slope: β̂", "meaning": "The slope estimated by the selected model. It is the fitted log-wage difference associated with one standard deviation more measured expertise.", "origin": null, "calculation": ""}, "argmin": {"title": "Choose the Best-Fitting Coefficients", "meaning": "Choose the values of a and b that make the expression to the right as small as possible.", "origin": null, "calculation": ""}, "candidate-intercept": {"title": "Candidate Intercept: a", "meaning": "A possible intercept considered when fitting the regression. The selected value becomes α̂.", "origin": null, "calculation": ""}, "candidate-slope": {"title": "Candidate Slope: b", "meaning": "A possible expertise slope considered when fitting the regression. The selected value becomes β̂.", "origin": null, "calculation": ""}, "employment-weight": {"title": "Employment Weight: ωⱼ", "meaning": "Occupation j’s OES employment count divided by the sample mean employment count. This multiplies its squared log-wage error in the weighted model.", "origin": null, "calculation": ""}, "employment-count": {"title": "Employment Count: Eⱼ", "meaning": "The OES employment total for occupation j. Each SOC occupation enters once.", "origin": null, "calculation": ""}, "mean-employment": {"title": "Mean Employment: Ē", "meaning": "The unweighted average employment count across the 752 occupations. Dividing every count by this same mean does not change the fitted coefficients.", "origin": null, "calculation": ""}, "occupation-sum": {"title": "Add Across Occupations", "meaning": "Add the squared errors across all 752 SOC occupations. In WLS, multiply each squared error by its employment weight before adding.", "origin": null, "calculation": ""}, "squared-error": {"title": "Square the Log-Wage Error", "meaning": "Square the difference between observed log wage and the candidate fitted log wage. This makes both positive and negative errors contribute positively.", "origin": null, "calculation": ""}, "sample-size": {"title": "752 Occupations", "meaning": "Both baseline models use the same 752 SOC occupations.", "origin": null, "calculation": ""}, "fitted-log-wage": {"title": "Fitted Log Wage: ŷⱼ", "meaning": "The log wage predicted for occupation j using α̂ + β̂Xⱼ. It is calculated from the estimated coefficients, rather than observed directly.", "origin": null, "calculation": ""}});

  Object.assign(definitions, {"result-expertise": {"title": "Expertise Coefficient", "meaning": "The estimated slope β̂. It measures the fitted difference in log mean wages associated with one standard deviation more measured expertise.", "calculation": "The estimates are 0.124 unweighted and 0.294 employment-weighted. Using 100 × (exp(β̂) − 1), these correspond to about 13.2% and 34.1% higher fitted wages.", "origin": null}, "result-slope-se": {"title": "HC1 Standard Error of the Expertise Coefficient", "meaning": "A measure of statistical uncertainty in the estimated expertise slope. It is not the spread of wages or the size of a typical occupation’s prediction error.", "calculation": "HC1 allows unexplained wage variation to differ across occupations. The standard errors are 0.016 unweighted and 0.027 employment-weighted. They do not account for omitted job characteristics or errors in the expertise measure.", "origin": null}, "result-constant": {"title": "Constant: The Estimated Intercept", "meaning": "The estimated intercept α̂. It is the fitted log wage for an occupation with expertise equal to zero, the sample-average expertise score.", "calculation": "The constants are 3.268 unweighted and 3.226 employment-weighted. These are log-wage values, not hourly wages in dollars.", "origin": null}, "result-constant-se": {"title": "HC1 Standard Error of the Constant", "meaning": "A measure of statistical uncertainty in the estimated intercept, using the same HC1 adjustment as for the expertise slope.", "calculation": "The values are 0.017 unweighted and 0.036 employment-weighted. These describe uncertainty in the intercept, not variation in observed wages.", "origin": null}, "result-n": {"title": "Number of Occupations", "meaning": "The number of SOC occupations used to fit each regression. Both models use exactly the same 752 observations.", "calculation": "This counts occupations, not individual workers. Each occupation has one expertise score, one wage measure, and one OES employment count.", "origin": null}, "result-r2": {"title": "R²: How Closely the Line Fits", "meaning": "The proportion of variation in occupation log wages accounted for by the fitted model, under that model’s weighting.", "calculation": "R² is 0.070 (7.0%) with equal occupation weights and 0.308 (30.8%) with employment weights. Because the weights differ, the two values summarize different weighted variation. They do not measure a causal contribution of expertise to pay.", "origin": null}, "result-adjusted-r2": {"title": "Adjusted R²", "meaning": "R² adjusted for the number of predictors and the sample size. It applies a penalty for adding predictors.", "calculation": "Both baseline models have one expertise predictor plus an intercept and use 752 occupations. Their adjusted R² values are 0.069 and 0.307. The weighted value uses employment-weighted model fit.", "origin": null}});

  const triggers = [...document.querySelectorAll('math [data-variable], .measure-help[data-variable]')];
  if (!triggers.length) return;
  const popup = document.createElement('div');
  popup.id = 'variable-popover';
  popup.className = 'variable-popover';
  popup.hidden = true;
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-labelledby', 'variable-title');
  popup.innerHTML = '<button type="button" class="variable-close" aria-label="Close variable explanation">Close</button><p class="variable-kicker">Inside the Formula</p><h3 id="variable-title"></h3><p id="variable-meaning"></p><p id="variable-calculation"></p><a class="variable-origin" href="#"></a>';
  document.body.append(popup);
  const closeButton = popup.querySelector('button');
  const title = popup.querySelector('h3');
  const meaning = popup.querySelector('#variable-meaning');
  const calculation = popup.querySelector('#variable-calculation');
  const originLink = popup.querySelector('a');
  let current = null;
  let timer = null;
  let pinned = false;
  let returningFocus = false;

  function clearTimer() { if (timer !== null) { clearTimeout(timer); timer = null; } }
  function close(restoreFocus = false) {
    clearTimer();
    const previous = current;
    if (previous) previous.setAttribute('aria-expanded', 'false');
    current = null;
    pinned = false;
    popup.hidden = true;
    if (restoreFocus && previous) {
      returningFocus = true;
      previous.focus({ preventScroll: true });
      returningFocus = false;
    }
  }
  function position() {
    if (!current || popup.hidden) return;
    const r = current.getBoundingClientRect();
    const p = popup.getBoundingClientRect();
    const gap = 7;
    const left = Math.max(12, Math.min(r.left, window.innerWidth - p.width - 12));
    const top = r.bottom + gap + p.height <= window.innerHeight - 12
      ? r.bottom + gap
      : Math.max(12, r.top - p.height - gap);
    popup.style.left = left + 'px';
    popup.style.top = top + 'px';
  }
  function open(trigger, pin = false, focus = false) {
    const definition = definitions[trigger.dataset.variable];
    if (!definition) return;
    if (pinned && current !== trigger && !pin) return;
    clearTimer();
    if (current && current !== trigger) current.setAttribute('aria-expanded', 'false');
    current = trigger;
    pinned = pin || pinned;
    title.textContent = definition.title;
    meaning.textContent = definition.meaning;
    calculation.textContent = definition.calculation;
    calculation.hidden = !definition.calculation;
    const formula = trigger.closest('[id^="equation-"]') || trigger.closest('.formula-block');
    const equation = formula ? Number(formula.id.replace('equation-', '')) : NaN;
    popup.querySelector('.variable-kicker').textContent = trigger.classList.contains('measure-help') ? 'Inside the Results Table' : 'Inside the Formula';
    originLink.hidden = !Number.isInteger(definition.origin) || definition.origin >= equation;
    if (!originLink.hidden) {
      originLink.href = '#equation-' + definition.origin;
      originLink.textContent = 'Go to Equation ' + definition.origin;
    } else {
      originLink.removeAttribute('href');
      originLink.textContent = '';
    }
    popup.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    position();
    if (focus) closeButton.focus({ preventScroll: true });
  }
  function scheduleClose() {
    clearTimer();
    if (pinned) return;
    timer = setTimeout(() => {
      if (popup.matches(':hover') || popup.contains(document.activeElement)) return;
      if (current && (current.matches(':hover') || current === document.activeElement)) return;
      close();
    }, 180);
  }

  triggers.forEach(trigger => {
    const definition = definitions[trigger.dataset.variable];
    if (!definition) return;
    trigger.setAttribute('tabindex', '0');
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-label', definition.title + '. Show explanation.');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', popup.id);
    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('pointerenter', () => open(trigger));
    trigger.addEventListener('pointerleave', scheduleClose);
    trigger.addEventListener('focus', () => { if (!returningFocus) open(trigger); });
    trigger.addEventListener('blur', scheduleClose);
    trigger.addEventListener('click', event => { event.stopPropagation(); open(trigger, true, true); });
    trigger.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault(); event.stopPropagation(); open(trigger, true, true);
      }
    });
  });
  popup.addEventListener('pointerenter', clearTimer);
  popup.addEventListener('pointerleave', scheduleClose);
  popup.addEventListener('focusin', clearTimer);
  popup.addEventListener('focusout', scheduleClose);
  closeButton.addEventListener('click', () => close(true));
  originLink.addEventListener('click', event => {
    event.preventDefault();
    const target = document.querySelector(originLink.getAttribute('href'));
    close();
    if (!target) return;
    const region = target.querySelector('.formula-scroll');
    if (region) region.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: 'auto', block: 'start' });
  });
  document.addEventListener('pointerdown', event => {
    if (!popup.hidden && !popup.contains(event.target) && !(current && current.contains(event.target))) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !popup.hidden) { event.preventDefault(); close(popup.contains(document.activeElement)); }
  });
  document.addEventListener('scroll', () => { if (!popup.hidden) { if (pinned) position(); else close(); } }, true);
  window.addEventListener('resize', position);
})();
