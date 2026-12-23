/* AZ Botsmith: 2-Minute Website & AI Readiness Check. Lead requests go to Formspree (formspree.io/f/mljnopqg). */
(function () {
  "use strict";
  var form = document.getElementById("check-form");
  if (!form) return;
  document.documentElement.classList.add("js");

  var steps = Array.prototype.slice.call(form.querySelectorAll(".check-step"));
  var total = steps.length;
  var current = 0;
  var back = document.getElementById("check-back");
  var next = document.getElementById("check-next");
  var err = document.getElementById("check-error");
  var progressText = document.getElementById("check-progress-text");
  var barFill = document.getElementById("check-bar-fill");
  var status = document.getElementById("check-status");
  var result = document.getElementById("check-result");
  var bizOtherWrap = document.getElementById("biz-other-wrap");
  var siteUrl = document.getElementById("site-url");
  var noSite = document.getElementById("no-site");
  var leadForm = document.getElementById("lead-form");
  var submitBtn = document.getElementById("lead-submit");
  var submitLabel = submitBtn.textContent;
  var sendError = document.getElementById("lead-send-error");
  var endpoint = "https://formspree.io/f/mljnopqg";
  var answers = null;
  var sending = false;

  function announce(msg) { status.textContent = ""; window.setTimeout(function () { status.textContent = msg; }, 50); }
  function legendOf(i) { return steps[i].querySelector("legend"); }

  function updateOther() {
    var elseOpt = document.getElementById("biz-else");
    bizOtherWrap.hidden = !(elseOpt && elseOpt.checked);
  }

  function show(i, focus) {
    current = i;
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    back.hidden = i === 0;
    next.textContent = i === total - 1 ? "See my readout" : "Next";
    progressText.textContent = "Step " + (i + 1) + " of " + total;
    barFill.style.width = Math.round(((i + 1) / total) * 100) + "%";
    err.hidden = true;
    if (focus) {
      var lg = legendOf(i);
      lg.focus();
      announce("Step " + (i + 1) + " of " + total + ": " + lg.textContent);
    }
  }

  function checked(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function validate(i) {
    var names = ["business_type", "biggest_headache", null, "lead_volume", "timing"];
    if (names[i]) {
      if (!checked(names[i])) {
        err.textContent = "Please choose one answer to continue.";
        err.hidden = false;
        announce(err.textContent);
        var first = steps[i].querySelector("input");
        if (first) first.focus();
        return false;
      }
    }
    err.hidden = true;
    return true;
  }

  function cleanUrl(v) {
    v = (v || "").trim();
    if (!v) return "";
    return /^https?:\/\//i.test(v) ? v : "https://" + v;
  }

  function collect() {
    var biz = checked("business_type");
    var other = (document.getElementById("biz-other").value || "").trim();
    if (biz === "Something else" && other) biz = "Something else: " + other;
    var none = noSite.checked;
    return {
      business_type: biz,
      headache: checked("biggest_headache"),
      website: none ? "No website yet" : (cleanUrl(siteUrl.value) || "Not given"),
      hasSite: !none && !!siteUrl.value.trim(),
      noSite: none,
      slips: checked("lead_volume"),
      timing: checked("timing")
    };
  }

  function readout(a) {
    var site = a.hasSite ? a.website : "";
    var audit = site
      ? "Send us " + site + " and we will run a real WCAG accessibility and AEO (AI search) audit on it, then send back a plain-English report of what we find and what to fix first."
      : (a.noSite
        ? "We will talk through what a simple, accessible, AI-readable website would need for your business, and what it would take to build it in your own accounts."
        : "Send us your website address (or tell us you do not have one yet) and we will run a real WCAG accessibility and AEO (AI search) audit and send back a plain-English report.");
    var p, s;
    switch (a.headache) {
      case "Missed calls or slow lead follow-up":
        p = "Catching the calls and leads that slip through.";
        s = "Start with a free conversation about how calls reach you today. An AI phone or text assistant can answer common questions and capture the caller's details when you cannot pick up, and you approve anything it sends out. " + (site ? "While we talk, we can also run a real WCAG and AEO audit on " + site + " to see whether visitors can easily find how to reach you." : "");
        break;
      case "Outdated or hard-to-find website":
        p = "Making your website easy to find, read, and act on.";
        s = audit;
        break;
      case "ADA / WCAG accessibility risk":
        p = "Checking your website against WCAG accessibility basics.";
        s = site
          ? "We will run a real WCAG accessibility check on " + site + " and send back a plain-English before table with a proposed list of fixes. An automated check finds many common issues, but it is not a full legal compliance review."
          : audit;
        break;
      case "Manual quotes, scheduling, or paperwork":
        p = "Cutting down manual quotes, scheduling, and paperwork.";
        s = "Start with a free walk-through of the tasks that eat your week. We will suggest one or two simple AI tools or a small custom tool for those jobs, set up in your own accounts, with you approving anything that goes out.";
        break;
      default:
        p = "Getting a clear overall picture of your website and daily workflow.";
        s = audit;
    }
    var extra = [];
    if (a.slips === "Often (10+ per week)") extra.push("You said leads or calls slip through often (10 or more a week), so fixing follow-up is worth putting near the top of the list.");
    else if (a.slips === "Regularly (3-10 per week)") extra.push("You said leads or calls slip through regularly (3 to 10 a week), which adds up over a month.");
    else if (a.slips === "Not sure") extra.push("If you are not sure how many leads slip through, a week of noting missed calls and unanswered messages will give a clearer picture.");
    if (a.timing === "Right away") extra.push("You want to tackle this right away, so we can set up a free conversation soon.");
    else if (a.timing === "Just exploring") extra.push("Since you are just exploring, the free audit report is a no-pressure way to see where things stand.");
    return { priority: p, step: s.replace(/\s+$/, ""), extra: extra.join(" ") };
  }

  // With JavaScript on, the answer fields kept for a no-JavaScript submit are switched off,
  // and the request is built from the collected answers with clean field names instead.
  Array.prototype.forEach.call(leadForm.querySelectorAll("[data-js-answer]"), function (el) { el.disabled = true; });

  function fillHidden(a) {
    document.getElementById("lead-business-type").value = a.business_type;
    document.getElementById("lead-headache").value = a.headache;
    document.getElementById("lead-website").value = a.website;
    document.getElementById("lead-slips").value = a.slips;
    document.getElementById("lead-timing").value = a.timing;
    var r = readout(a);
    document.getElementById("lead-priority").value = r.priority + (r.extra ? " " + r.extra : "");
  }

  function mailtoFor(name, email) {
    var a = answers || collect();
    var lines = [
      "Hello AZ Botsmith,", "",
      "Please send my free audit / contact me.", "",
      "Name: " + name, "Email: " + email,
      "Phone: " + (document.getElementById("lead-phone").value.trim() || "Not given"), "",
      "My 2-Minute Check answers:",
      "Business type: " + a.business_type,
      "Biggest headache: " + a.headache,
      "Website: " + a.website,
      "Leads or calls slipping through: " + a.slips,
      "Timing: " + a.timing,
      "", "Thank you."
    ];
    return "mailto:hello@azbotsmith.com?subject=" + encodeURIComponent("2-Minute Check: free audit request from " + name) + "&body=" + encodeURIComponent(lines.join("\n"));
  }

  function setSending(on) {
    sending = on;
    submitBtn.disabled = on;
    submitBtn.textContent = on ? "Sending..." : submitLabel;
    if (on) leadForm.setAttribute("aria-busy", "true"); else leadForm.removeAttribute("aria-busy");
  }

  function showResult() {
    answers = collect();
    var r = readout(answers);
    document.getElementById("result-priority").textContent = r.priority;
    document.getElementById("result-step").textContent = r.step;
    document.getElementById("result-extra").textContent = r.extra;
    document.getElementById("result-extra").hidden = !r.extra;
    fillHidden(answers);
    form.hidden = true;
    result.hidden = false;
    var h = document.getElementById("result-heading");
    h.focus();
    announce("Your readout is ready. Number 1 priority: " + r.priority);
  }

  next.addEventListener("click", function () {
    if (!validate(current)) return;
    if (current < total - 1) show(current + 1, true);
    else showResult();
  });
  back.addEventListener("click", function () { if (current > 0) show(current - 1, true); });

  form.addEventListener("change", function (e) {
    if (e.target.name === "business_type") updateOther();
    if (e.target === noSite && noSite.checked) siteUrl.value = "";
    if (e.target === siteUrl) return;
    err.hidden = true;
  });
  siteUrl.addEventListener("input", function () { if (siteUrl.value.trim()) noSite.checked = false; });

  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "button") {
      e.preventDefault();
      next.click();
    }
  });

  function restart() {
    form.reset();
    updateOther();
    leadForm.reset();
    leadForm.hidden = false;
    document.getElementById("check-confirm").hidden = true;
    sendError.hidden = true;
    setSending(false);
    ["lead-name", "lead-email"].forEach(function (id) { document.getElementById(id).removeAttribute("aria-invalid"); });
    document.getElementById("lead-error").hidden = true;
    result.hidden = true;
    form.hidden = false;
    show(0, false);
    legendOf(0).focus();
    announce("The check has been reset. Step 1 of " + total + ".");
  }
  document.getElementById("check-restart").addEventListener("click", restart);
  document.getElementById("check-restart-2").addEventListener("click", restart);

  leadForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;
    var name = document.getElementById("lead-name");
    var email = document.getElementById("lead-email");
    var lerr = document.getElementById("lead-error");
    var bad = null, msg = "";
    name.removeAttribute("aria-invalid"); email.removeAttribute("aria-invalid");
    if (!name.value.trim()) { bad = name; msg = "Please enter your name."; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { bad = email; msg = email.value.trim() ? "Please enter a valid email address." : "Please enter your email address."; }
    if (bad) {
      bad.setAttribute("aria-invalid", "true");
      lerr.textContent = msg; lerr.hidden = false;
      announce(msg);
      bad.focus();
      return;
    }
    lerr.hidden = true;
    sendError.hidden = true;
    var a = answers || collect();
    fillHidden(a);
    var nm = name.value.trim(), em = email.value.trim();
    document.getElementById("lead-subject").value = "2-Minute Check: free audit request from " + nm;
    document.getElementById("lead-replyto").value = em;
    var data = new FormData();
    data.append("name", nm);
    data.append("email", em);
    data.append("phone", document.getElementById("lead-phone").value.trim());
    data.append("business_type", a.business_type);
    data.append("biggest_headache", a.headache);
    data.append("website", a.website);
    data.append("lead_volume", a.slips);
    data.append("timing", a.timing);
    data.append("priority_summary", document.getElementById("lead-priority").value);
    data.append("_subject", document.getElementById("lead-subject").value);
    data.append("_replyto", em);
    var gotcha = document.getElementById("lead-gotcha").value;
    if (gotcha) data.append("_gotcha", gotcha);
    setSending(true);
    announce("Sending your request.");
    fetch(endpoint, { method: "POST", body: data, headers: { "Accept": "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("Formspree responded " + res.status);
        setSending(false);
        leadForm.hidden = true;
        var confirm = document.getElementById("check-confirm");
        var text = "Sent! We\u2019ll review your answers and follow up at " + em + ".";
        document.getElementById("confirm-text").textContent = text;
        confirm.hidden = false;
        document.getElementById("confirm-heading").focus();
        announce(text);
      })
      .catch(function () {
        setSending(false);
        document.getElementById("lead-mailto").href = mailtoFor(nm, em);
        sendError.hidden = false;
        announce("Sorry, your request could not be sent. Please try again, or email hello at azbotsmith dot com or call 480-270-4787.");
        document.getElementById("lead-retry").focus();
      });
  });

  document.getElementById("lead-retry").addEventListener("click", function () {
    sendError.hidden = true;
    if (typeof leadForm.requestSubmit === "function") leadForm.requestSubmit(submitBtn);
    else submitBtn.click();
  });

  updateOther();
  show(0, false);
})();
