(() => {
  'use strict';

  const definitions = {
  "rating-scale": {
    "title": "Why Divide by 100?",
    "origin": null,
    "meaning": "The gap is measured in hundreds of Elo points. A gap of 100 points becomes 1.",
    "calculation": "This scale is chosen for interpretation, not estimated."
  },
  "G": {
    "title": "Goals Scored",
    "origin": null,
    "meaning": "Goals scored by the named team in the match.",
    "calculation": ""
  },
  "Y": {
    "title": "Observed Home Goal Difference",
    "origin": 1,
    "meaning": "Home goals minus away goals. Positive means a home win, negative means an away win and zero means a draw.",
    "calculation": ""
  },
  "E": {
    "title": "Prematch ClubElo Rating",
    "origin": null,
    "meaning": "A rating measuring strength from previous results. The value used for the match comes from before kickoff.",
    "calculation": "The existing match merge uses the rating valid on the calendar day before kickoff."
  },
  "d": {
    "title": "Observed Prematch Elo Difference",
    "origin": 2,
    "meaning": "The home rating minus the away rating, divided by 100. A value of 1 means a home team advantage of 100 points.",
    "calculation": ""
  },
  "beta": {
    "title": "Elo Coefficient",
    "origin": 3,
    "meaning": "The change in predicted goal margin associated with an increase of 100 points in the home Elo advantage, conditional on the other terms.",
    "calculation": "Estimated jointly with ability and home effects. There is one beta per league across the retained seasons."
  },
  "mu": {
    "title": "Home Baseline for the League and Season",
    "origin": 3,
    "meaning": "The average total home effect across clubs in that league and season, once r is centered.",
    "calculation": "Estimated jointly with beta, ability and the club home deviations. No separate alpha baseline is added."
  },
  "r": {
    "title": "Extra Home Effect for the Club and Season",
    "origin": 3,
    "meaning": "A hosting club’s home advantage above or below the average for its league and season.",
    "calculation": "The values sum to zero within each league and season."
  },
  "r-hat": {
    "title": "Estimated Extra Home Advantage",
    "origin": 3,
    "meaning": "The fitted deviation from average home advantage for that club and season. Positive is above average. Negative is below average.",
    "calculation": "Estimated in the joint model. Pointwise confidence intervals do not adjust for the many clubs being compared."
  },
  "r-bar": {
    "title": "Historical Mean Relative Home Advantage",
    "origin": 5,
    "meaning": "The average of a club’s estimated relative home advantages, with equal weight for each season. The hat marks an estimate and the bar marks its historical average.",
    "calculation": "Each retained season counts equally. Different clubs can have different observed histories."
  },
  "h": {
    "title": "Total Club Home Advantage",
    "origin": 4,
    "meaning": "The baseline for the league and season plus the club’s additional home effect.",
    "calculation": "It is a derived quantity, not a second independent coefficient beside mu and r."
  },
  "epsilon": {
    "title": "Unexplained Match Variation",
    "origin": 3,
    "meaning": "The part of the match outcome not explained by the regression components.",
    "calculation": "This is why an individual result adjusted for Elo is not automatically home advantage."
  },
  "T": {
    "title": "Number of Observed Seasons",
    "origin": 5,
    "meaning": "The number of retained seasons in a club’s historical average.",
    "calculation": ""
  },
  "S": {
    "title": "Set of Observed Seasons",
    "origin": 5,
    "meaning": "The retained seasons in which that club appears in that league.",
    "calculation": ""
  },
  "m": {
    "title": "Match Index",
    "origin": null,
    "meaning": "The particular match being observed.",
    "calculation": ""
  },
  "i": {
    "title": "Home Team Index",
    "origin": null,
    "meaning": "The hosting club for the match. In a club average or constraint, i indexes the club being considered.",
    "calculation": ""
  },
  "j": {
    "title": "Away Team Index",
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
    "meaning": "The season. A lag of one season refers to the immediately preceding calendar season, not the previous available row.",
    "calculation": ""
  },
  "sum": {
    "title": "Add the Indexed Values",
    "origin": null,
    "meaning": "Add the terms over the matches, clubs or seasons named under the summation sign.",
    "calculation": "An arithmetic check or average is not another OLS regression."
  },
  "q": {
    "title": "Persistent Remaining Club Ability",
    "origin": 3,
    "meaning": "A stable club adjustment in the model of goal margins after accounting for Elo and home effects. It applies through the difference between both opponents.",
    "calculation": "One q is estimated per club within its league. It stays constant across seasons. Prematch Elo can still change each match."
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
