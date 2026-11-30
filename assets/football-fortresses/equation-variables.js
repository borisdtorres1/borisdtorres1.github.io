(() => {
  'use strict';

  const definitions = {
  "rating-scale": {
    "title": "Why Divide by 100?",
    "origin": null,
    "meaning": "The gap is measured in hundreds of Elo points. A 100-point gap becomes 1.",
    "calculation": "This scale is chosen for interpretation, not estimated."
  },
  "G": {
    "title": "Goals Scored",
    "origin": null,
    "meaning": "Goals scored by the named team in the match.",
    "calculation": ""
  },
  "Y": {
    "title": "Actual Home Goal Difference",
    "origin": 1,
    "meaning": "Home goals minus away goals. Positive means a home win, negative means an away win and zero means a draw.",
    "calculation": ""
  },
  "Y-hat": {
    "title": "Predicted Home Goal Difference",
    "origin": 9,
    "meaning": "The goal margin fitted by the joint regression. It combines Elo, the opponent ability difference, the home baseline and the hosting club effect.",
    "calculation": ""
  },
  "E": {
    "title": "Pre-Match ClubElo Rating",
    "origin": null,
    "meaning": "A rating measuring strength from previous results. The value used for the match comes from before kickoff.",
    "calculation": "The existing match merge uses the rating valid on the calendar day before kickoff."
  },
  "d": {
    "title": "Pre-Match Elo Difference",
    "origin": 2,
    "meaning": "The home rating minus the away rating, divided by 100. A value of 1 means a 100-point home-team advantage.",
    "calculation": ""
  },
  "beta": {
    "title": "Elo Coefficient",
    "origin": 3,
    "meaning": "The change in predicted goal margin associated with a 100-point increase in the home Elo advantage, conditional on the other terms.",
    "calculation": "Estimated jointly with ability and home effects. There is one beta per league across the retained seasons."
  },
  "beta-hat": {
    "title": "Estimated Elo Coefficient",
    "origin": 3,
    "meaning": "The fitted Elo-to-goal-margin coefficient. The hat indicates an estimate.",
    "calculation": "It comes from the joint regression, not a separate calibration that is frozen in a later regression."
  },
  "a": {
    "title": "Persistent Remaining Club Ability",
    "origin": 3,
    "meaning": "A stable club adjustment in the goal-margin model after accounting for Elo and home effects. It applies through the difference between both opponents.",
    "calculation": "The underlying coefficient has no season subscript. Elo itself can change every match."
  },
  "a-hat": {
    "title": "Estimated Persistent Remaining Ability",
    "origin": 3,
    "meaning": "The fitted persistent club adjustment. The same underlying value applies at home and away across seasons.",
    "calculation": "For reporting among one season’s active clubs, a common centering shift leaves every opponent difference unchanged."
  },
  "seasonal-a": {
    "title": "Seasonal Remaining Ability: Alternative Model",
    "origin": 18,
    "meaning": "A club-season ability adjustment used only in the seasonal-ability sensitivity model.",
    "calculation": "This changes the strength assumption. It is not an additional term in the persistent main model."
  },
  "mu": {
    "title": "League-Season Home Baseline",
    "origin": 3,
    "meaning": "The equal-club mean total home effect in that league-season, once r is centered.",
    "calculation": "Estimated jointly with beta, ability and the club home deviations. No separate alpha baseline is added."
  },
  "mu-hat": {
    "title": "Estimated League-Season Home Baseline",
    "origin": 3,
    "meaning": "The fitted mean home advantage for the retained clubs in that league-season.",
    "calculation": "In the balanced sample it equals the mean Elo-adjusted margin from the same fit."
  },
  "r": {
    "title": "Club-Season Extra Home Effect",
    "origin": 3,
    "meaning": "A hosting club’s home advantage above or below its league-season average.",
    "calculation": "The values sum to zero within each league-season."
  },
  "r-hat": {
    "title": "Estimated Extra Home Advantage",
    "origin": 3,
    "meaning": "The fitted club-season deviation from average home advantage. Positive is above average; negative is below average.",
    "calculation": "Estimated directly in the joint model. Its confidence interval is needed before calling a club unusual."
  },
  "r-bar": {
    "title": "Historical Mean Relative Home Advantage",
    "origin": 14,
    "meaning": "The average of a club’s estimated relative home effects over its observed seasons.",
    "calculation": "Each retained season counts equally. Different clubs can have different observed histories."
  },
  "h": {
    "title": "Total Club Home Advantage",
    "origin": 7,
    "meaning": "The league-season baseline plus the club’s additional home effect.",
    "calculation": "It is a derived quantity, not a second independent coefficient beside mu and r."
  },
  "h-hat": {
    "title": "Estimated Total Club Home Advantage",
    "origin": 7,
    "meaning": "The fitted total home effect, calculated as estimated mu plus estimated r.",
    "calculation": "It is recovered from the same joint regression."
  },
  "epsilon": {
    "title": "Unexplained Match Variation",
    "origin": 3,
    "meaning": "The part of the match outcome not explained by the regression components.",
    "calculation": "This is why an individual Elo-adjusted result is not automatically home advantage."
  },
  "R": {
    "title": "Elo-Adjusted Goal Difference",
    "origin": 4,
    "meaning": "The actual goal difference after subtracting the jointly fitted Elo contribution.",
    "calculation": "Calculated after estimation; it can still contain the ability difference, home effect and match noise."
  },
  "Q": {
    "title": "Margin After Both Strength Contributions",
    "origin": 10,
    "meaning": "R after also subtracting the fitted persistent ability difference.",
    "calculation": "Averaging this over a club’s home games recovers its fitted total home effect."
  },
  "C": {
    "title": "Set of Clubs",
    "origin": 5,
    "meaning": "With a league subscript, all observed clubs in that league. With league and season subscripts, only the clubs active in that retained season.",
    "calculation": ""
  },
  "N": {
    "title": "Number of Active Clubs",
    "origin": null,
    "meaning": "The number of retained clubs in a league-season.",
    "calculation": ""
  },
  "M": {
    "title": "Matches in a League-Season",
    "origin": 12,
    "meaning": "The number of retained fixtures in the complete league-season schedule.",
    "calculation": "With N retained clubs playing each opponent home and away, M = N(N − 1)."
  },
  "home-count": {
    "title": "Number of Home Fixtures",
    "origin": 11,
    "meaning": "The number of retained home matches for the club in that league-season.",
    "calculation": ""
  },
  "T": {
    "title": "Number of Observed Seasons",
    "origin": 14,
    "meaning": "The number of retained seasons in a club’s historical average.",
    "calculation": ""
  },
  "S": {
    "title": "Set of Observed Seasons",
    "origin": 14,
    "meaning": "The retained seasons in which that club appears in that league.",
    "calculation": ""
  },
  "SE": {
    "title": "HC3 Standard Error",
    "origin": 13,
    "meaning": "An uncertainty measure calculated from the covariance matrix of the joint regression.",
    "calculation": "HC3 permits unequal match-error variances. It does not automatically allow arbitrary dependence between matches."
  },
  "multiplier": {
    "title": "The 1.96 Multiplier",
    "origin": 13,
    "meaning": "The usual normal-approximation multiplier for a pointwise 95% interval.",
    "calculation": "It is chosen for the interval, not estimated by OLS."
  },
  "m": {
    "title": "Match Index",
    "origin": null,
    "meaning": "The particular match being observed.",
    "calculation": ""
  },
  "i": {
    "title": "Home-Team Index",
    "origin": null,
    "meaning": "The hosting club for the match. In a club average or constraint, i indexes the club being considered.",
    "calculation": ""
  },
  "j": {
    "title": "Away-Team Index",
    "origin": null,
    "meaning": "The visiting opponent in the match.",
    "calculation": ""
  },
  "league": {
    "title": "League Index",
    "origin": null,
    "meaning": "The league in which the match is played.",
    "calculation": ""
  },
  "s": {
    "title": "Season Index",
    "origin": null,
    "meaning": "The season. A previous-season lag refers to the immediately preceding calendar season, not the previous available row.",
    "calculation": ""
  },
  "sum": {
    "title": "Add the Indexed Values",
    "origin": null,
    "meaning": "Add the terms over the matches, clubs or seasons named under the summation sign.",
    "calculation": "An arithmetic check or average is not another OLS regression."
  },
  "rho": {
    "title": "Persistence Coefficient",
    "origin": 16,
    "meaning": "The association between the current estimated relative home advantage and the same club’s immediately preceding season.",
    "calculation": "Estimated in a later AR regression. Its inference is conditional on the estimated effects and has measurement-error limitations."
  },
  "delta": {
    "title": "Post-COVID Shift",
    "origin": 16,
    "meaning": "The intercept difference for retained post-COVID season pairs in the AR regression.",
    "calculation": "This is an era control, not a causal estimate of the pandemic."
  },
  "post-covid": {
    "title": "Post-COVID Indicator",
    "origin": 16,
    "meaning": "One for retained seasons starting in 2021 or later, zero for retained pre-COVID seasons.",
    "calculation": "No lagged pair crosses the two omitted pandemic seasons."
  },
  "c": {
    "title": "AR Intercept",
    "origin": 16,
    "meaning": "The starting level in the persistence regression.",
    "calculation": ""
  },
  "v": {
    "title": "AR Residual",
    "origin": 16,
    "meaning": "Variation in current estimated home effects not explained by the lag and era indicator.",
    "calculation": ""
  }
};

  const triggers = [...document.querySelectorAll('math [data-variable]')];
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
    const equation = Number(trigger.closest('.formula-block').id.replace('equation-', ''));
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
