const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../public/assets/engine.js");

test("Lemon Squeezy March 31, 2027 MoR Net-Keep comparison & countdown", () => {
  const res = E.calculateLemonSqueezyMoR({
    monthlyGmvUsd: 35000,
    avgOrderValueUsd: 49,
    intlSharePct: 55,
    includeFreemiusGateway: true,
    referenceDate: "2026-12-17"
  });
  assert.equal(res.daysUntilShutdown, 104);
  assert.equal(res.annualGmvUsd, 420000);

  const stripe = res.providers.find((p) => p.id === "stripe_managed");
  const creem = res.providers.find((p) => p.id === "creem");
  const dodo = res.providers.find((p) => p.id === "dodo_payments");
  const polar = res.providers.find((p) => p.id === "polar_starter");
  const freemius = res.providers.find((p) => p.id === "freemius");

  assert.ok(creem.annualNetKeepUsd > dodo.annualNetKeepUsd);
  assert.ok(dodo.annualNetKeepUsd > polar.annualNetKeepUsd);
  assert.ok(polar.annualNetKeepUsd > stripe.annualNetKeepUsd);
  assert.ok(freemius.annualNetKeepUsd > stripe.annualNetKeepUsd);
  assert.ok(res.annualSavingsVsStripeManagedUsd > 12000);
});

test("Lemon Squeezy Webhook JSON Mapper translates events & HMAC signatures", () => {
  const sample = {
    meta: { event_name: "subscription_updated", custom_data: { user_id: "u_42" } },
    data: { id: "991", attributes: { total: 9900, currency: "usd", user_email: "dev@rbviv.io", status: "active" } }
  };
  const creem = E.mapLemonSqueezyWebhook(sample, "creem");
  assert.equal(creem.mappedEvent, "subscription.updated");
  assert.equal(creem.normalizedPayload.amount_cents, 9900);
  assert.match(creem.signatureHeaderChange, /creem-signature/);

  const stripe = E.mapLemonSqueezyWebhook(sample, "stripe_managed");
  assert.equal(stripe.mappedEvent, "customer.subscription.updated");
  assert.match(stripe.signatureHeaderChange, /Stripe-Signature/);
});

test("Udemy 15% pool cut vs 97% coupon, Skool $99 Pro + 40% affiliate & Circle", () => {
  const res = E.calculateUdemyMigration({
    monthlyPoolMinutesGrossUsd: 14000,
    monthlyOrganicMarketplaceGrossUsd: 4500,
    activeStudentList: 4200,
    communityMonthlyPriceUsd: 49,
    conversionRatePct: 2.5,
    referredProCreators: 6
  });
  // 15% of 14000 = 2100; 37% of 4500 = 1665 -> 3765/mo
  assert.equal(res.udemyStatusQuoMonthlyUsd, 3765);
  assert.equal(res.skoolAffiliateMonthlyUsd, 237.6);
  assert.ok(res.skoolNetMonthlyUsd > res.udemyStatusQuoMonthlyUsd);
  assert.ok(res.udemy97CouponMonthlyUsd > res.udemyStatusQuoMonthlyUsd);
  assert.ok(res.circleNetMonthlyUsd > res.udemyStatusQuoMonthlyUsd);
});

test("Atlassian Connect Jan 31, 2027 EoL vs Pure-Forge 0% tier & Host-Tier Seat-Matching", () => {
  const res = E.calculateAtlassianForge({
    currentAppSeatsBilled: 350,
    hostParentInstanceSeats: 1000,
    monthlyPerSeatPriceUsd: 3.5,
    customerInstalls: 20,
    legacyConnectInfraMonthlyUsd: 1500,
    migrationEngCostUsd: 18000,
    referenceDate: "2026-12-17"
  });
  assert.equal(res.daysUntilConnectEol, 45);
  assert.equal(res.forgeCommissionUsd, 0); // Gross $648,900 < $1,000,000 Pure-Forge 0% incentive threshold
  assert.ok(res.annualNetUpliftUsd > 400000);
  assert.ok(res.paybackMonths < 2);
});

test("Vacasa Full-Service 40%-50% stacked fee drag vs Half-Service 10% & TIDY 3.9%", () => {
  const res = E.calculateVacasaStrExit({
    annualNightlyRentGrossUsd: 85000,
    turnoversPerYear: 42,
    actualCleanerCostPerTurnUsd: 165,
    vacasaNominalMgmtPct: 30,
    guestBookingAdminSpreadPct: 12,
    cleanerMarkupSpreadPct: 32,
    capRatePct: 7.0
  });
  assert.ok(res.vacasaStackedDragPct >= 40 && res.vacasaStackedDragPct <= 50);
  assert.ok(res.tidyOwnerNetUsd > res.halfServiceOwnerNetUsd);
  assert.ok(res.halfServiceOwnerNetUsd > res.vacasaOwnerNetUsd);
  assert.ok(res.impliedPropertyValueUpliftUsd > 300000);
});
