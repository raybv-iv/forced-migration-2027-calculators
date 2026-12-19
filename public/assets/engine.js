/**
 * Forced-Migration 2027 Calculator Network — Deterministic Economics & Webhook Engine v2.0.0
 *
 * Covers:
 *  (a) Lemon Squeezy March 31, 2027 Shutdown MoR Net-Keep & Webhook JSON Mapper
 *  (b) Udemy 15% Subscription Pool Cut & Coursera Merger vs. 97% Coupon, Skool ($99 + 40% Affiliate) & Circle
 *  (c) Atlassian Connect Jan 31, 2027 EoL & 25% Commission vs. Pure-Forge 0% Commission + Host-Tier Seat-Matching
 *  (d) Vacasa / Casago Full-Service STR (40%-50% Stacked Fee Drag) vs. Half-Service (10%) & AI Self-Managed (TIDY 3.9%)
 *
 * Author: RBVIV Systems <290066404+raybv-iv@users.noreply.github.com>
 * Contact: https://github.com/raybv-iv
 * GitHub: https://github.com/raybv-iv
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ForcedMigrationEngine = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function parseUtc(iso) {
    const p = String(iso).split("-").map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  }

  function daysUntil(fromIso, targetIso) {
    return Math.round((parseUtc(targetIso) - parseUtc(fromIso)) / 86400000);
  }

  // (a) Lemon Squeezy March 31, 2027 Shutdown MoR Net-Keep Calculator
  function calculateLemonSqueezyMoR(input) {
    const monthlyGmvUsd = Math.max(0, Number(input.monthlyGmvUsd) || 25000);
    const avgOrderValueUsd = Math.max(1, Number(input.avgOrderValueUsd) || 49);
    const intlSharePct = Math.min(100, Math.max(0, Number(input.intlSharePct) ?? 55)) / 100;
    const includeFreemiusGateway = input.includeFreemiusGateway !== false;
    const referenceDate = input.referenceDate || "2026-12-17";

    const monthlyTxCount = monthlyGmvUsd > 0 ? Math.max(1, Math.round(monthlyGmvUsd / avgOrderValueUsd)) : 0;
    const annualGmvUsd = monthlyGmvUsd * 12;
    const annualTxCount = monthlyTxCount * 12;

    // Freemius progressive MoR platform fee brackets: 3.8% up to $100k/yr -> 2.0% $100k-$500k -> 0.5% above $500k
    // Plus optional underlying card gateway processing (2.9% + $0.30) or direct 3.8%->$0.5% blended modeling
    function computeFreemiusAnnualFee(annGmv, annTx) {
      const tier1 = Math.min(annGmv, 100000) * 0.038;
      const tier2 = Math.max(0, Math.min(annGmv - 100000, 400000)) * 0.020;
      const tier3 = Math.max(0, annGmv - 500000) * 0.005;
      const platformShare = tier1 + tier2 + tier3;
      const gatewayFee = includeFreemiusGateway ? annGmv * 0.029 + annTx * 0.30 : annTx * 0.50;
      return {
        platformShare,
        gatewayFee,
        totalFee: platformShare + gatewayFee,
        marginalRateLabel: annGmv > 500000 ? "0.5% top marginal tier" : annGmv > 100000 ? "2.0% mid tier" : "3.8% starter tier"
      };
    }

    const freemius = computeFreemiusAnnualFee(annualGmvUsd, annualTxCount);

    const providers = [
      {
        id: "stripe_managed",
        name: "Stripe Managed Payments (Default LS Migration)",
        formula: "6.4% + $0.30 (2.9%+$0.30 card + 3.5% MoR; +1.5% intl FX/card)",
        monthlyFeeUsd: 0,
        annualFeesUsd:
          annualGmvUsd * (0.064 + intlSharePct * 0.015) + annualTxCount * 0.30
      },
      {
        id: "lemon_squeezy_legacy",
        name: "Lemon Squeezy Legacy (Shutting Down Mar 31, 2027)",
        formula: "5.0% + $0.50 (+1.5% international surcharge)",
        monthlyFeeUsd: 0,
        annualFeesUsd:
          annualGmvUsd * (0.05 + intlSharePct * 0.015) + annualTxCount * 0.50
      },
      {
        id: "creem",
        name: "Creem (Merchant of Record)",
        formula: "3.9% + $0.40 ($0/mo, global tax compliance included)",
        monthlyFeeUsd: 0,
        annualFeesUsd: annualGmvUsd * 0.039 + annualTxCount * 0.40
      },
      {
        id: "dodo_payments",
        name: "Dodo Payments (Merchant of Record)",
        formula: "4.0% + $0.40 ($0/mo, global MoR & local APMs)",
        monthlyFeeUsd: 0,
        annualFeesUsd: annualGmvUsd * 0.040 + annualTxCount * 0.40
      },
      {
        id: "polar_starter",
        name: "Polar Starter ($0/mo Open-Source MoR)",
        formula: "5.0% + $0.50 ($0/mo Starter tier)",
        monthlyFeeUsd: 0,
        annualFeesUsd: annualGmvUsd * 0.050 + annualTxCount * 0.50
      },
      {
        id: "freemius",
        name: "Freemius (3.8% → 0.5% Progressive Volume MoR)",
        formula: includeFreemiusGateway
          ? `3.8%→0.5% MoR (${freemius.marginalRateLabel}) + 2.9%+$0.30 gateway`
          : `3.8%→0.5% MoR (${freemius.marginalRateLabel}) + $0.50 fixed`,
        monthlyFeeUsd: 0,
        annualFeesUsd: freemius.totalFee
      }
    ].map((p) => {
      const annualFeesRounded = Math.round(p.annualFeesUsd);
      const annualNetKeepUsd = Math.round(annualGmvUsd - annualFeesRounded);
      const effectiveTakePct =
        annualGmvUsd > 0 ? Number(((annualFeesRounded / annualGmvUsd) * 100).toFixed(2)) : 0;
      return {
        ...p,
        annualFeesUsd: annualFeesRounded,
        monthlyNetKeepUsd: Math.round(annualNetKeepUsd / 12),
        annualNetKeepUsd,
        effectiveTakePct
      };
    });

    const stripeDefault = providers.find((p) => p.id === "stripe_managed");
    const rankedAlternatives = providers
      .filter((p) => p.id !== "lemon_squeezy_legacy")
      .sort((a, b) => b.annualNetKeepUsd - a.annualNetKeepUsd);
    const bestProvider = rankedAlternatives[0];
    const annualSavingsVsStripeManagedUsd =
      bestProvider.annualNetKeepUsd - stripeDefault.annualNetKeepUsd;

    return {
      referenceDate,
      shutdownDate: "2027-03-31",
      daysUntilShutdown: daysUntil(referenceDate, "2027-03-31"),
      monthlyGmvUsd,
      annualGmvUsd,
      avgOrderValueUsd,
      monthlyTxCount,
      annualTxCount,
      intlSharePct: Math.round(intlSharePct * 100),
      providers,
      bestProvider,
      stripeDefault,
      annualSavingsVsStripeManagedUsd
    };
  }

  // Interactive Webhook JSON Migration Mapper (Lemon Squeezy JSON:API -> Target MoR)
  function mapLemonSqueezyWebhook(rawJsonOrObj, targetProvider) {
    let payload = rawJsonOrObj;
    if (typeof rawJsonOrObj === "string") {
      payload = JSON.parse(rawJsonOrObj);
    }
    const eventName = (payload && payload.meta && payload.meta.event_name) || "order_created";
    const customData = (payload && payload.meta && payload.meta.custom_data) || {};
    const attrs = (payload && payload.data && payload.data.attributes) || {};
    const id = (payload && payload.data && payload.data.id) || "ls_evt_001";

    const EVENT_MAP = {
      stripe_managed: {
        order_created: "checkout.session.completed",
        subscription_created: "customer.subscription.created",
        subscription_updated: "customer.subscription.updated",
        subscription_cancelled: "customer.subscription.deleted",
        subscription_payment_success: "invoice.paid",
        license_key_created: "entitlements.active_entitlement_summary.updated"
      },
      creem: {
        order_created: "checkout.completed",
        subscription_created: "subscription.active",
        subscription_updated: "subscription.updated",
        subscription_cancelled: "subscription.canceled",
        subscription_payment_success: "subscription.paid",
        license_key_created: "license.created"
      },
      dodo_payments: {
        order_created: "payment.succeeded",
        subscription_created: "subscription.active",
        subscription_updated: "subscription.plan_changed",
        subscription_cancelled: "subscription.cancelled",
        subscription_payment_success: "subscription.renewed",
        license_key_created: "license_key.created"
      },
      polar_starter: {
        order_created: "order.created",
        subscription_created: "subscription.created",
        subscription_updated: "subscription.updated",
        subscription_cancelled: "subscription.revoked",
        subscription_payment_success: "order.paid",
        license_key_created: "benefit_grant.created"
      }
    };

    const SIG_HEADERS = {
      stripe_managed: "Stripe-Signature (HMAC-SHA256 timestamped v1=...)",
      creem: "creem-signature (HMAC-SHA256 hex digest)",
      dodo_payments: "webhook-signature / webhook-id / webhook-timestamp (Standard Webhooks)",
      polar_starter: "webhook-signature / webhook-id / webhook-timestamp (Standard Webhooks)"
    };

    const target = EVENT_MAP[targetProvider] ? targetProvider : "creem";
    const mappedEvent = EVENT_MAP[target][eventName] || `${target}.${eventName}`;
    const totalCents = Number(attrs.total || attrs.subtotal || 4900);
    const currency = String(attrs.currency || "USD").toUpperCase();
    const email = attrs.user_email || "customer@example.com";

    return {
      targetProvider: target,
      sourceEvent: eventName,
      mappedEvent,
      signatureHeaderChange: `X-Signature (Lemon Squeezy) -> ${SIG_HEADERS[target]}`,
      normalizedPayload: {
        event_type: mappedEvent,
        migrated_from_ls_id: String(id),
        amount_cents: totalCents,
        currency,
        customer: {
          email,
          name: attrs.user_name || "Customer"
        },
        status: attrs.status || "paid",
        metadata: {
          ...customData,
          ls_store_id: attrs.store_id || null,
          ls_variant_id: attrs.first_order_item ? attrs.first_order_item.variant_id : attrs.variant_id || null
        }
      }
    };
  }

  // (b) Udemy 15% Subscription Pool Cut & Coursera Merger Payout Recovery Calculator
  function calculateUdemyMigration(input) {
    const monthlyPoolMinutesGrossUsd = Math.max(0, Number(input.monthlyPoolMinutesGrossUsd) || 12000);
    const monthlyOrganicMarketplaceGrossUsd = Math.max(0, Number(input.monthlyOrganicMarketplaceGrossUsd) || 4000);
    const activeStudentList = Math.max(10, Number(input.activeStudentList) || 3500);
    const communityMonthlyPriceUsd = Math.max(5, Number(input.communityMonthlyPriceUsd) || 49);
    const conversionRatePct = Math.min(50, Math.max(0.1, Number(input.conversionRatePct) || 2.5)) / 100;
    const referredProCreators = Math.max(0, Math.round(Number(input.referredProCreators) || 5));

    // 1. Udemy Status Quo (15% instructor share of subscription pool in 2026+ + 37% organic marketplace keep)
    const udemySubNetMonthly = monthlyPoolMinutesGrossUsd * 0.15;
    const udemyOrganicNetMonthly = monthlyOrganicMarketplaceGrossUsd * 0.37;
    const udemyStatusQuoMonthlyUsd = Math.round(udemySubNetMonthly + udemyOrganicNetMonthly);

    // 2. Udemy 97%-Keep Own-Coupon Funnel (driving direct student purchases via instructor referral codes)
    const convertedMembers = Math.max(1, Math.round(activeStudentList * conversionRatePct));
    const directCourseGrossMonthly = convertedMembers * communityMonthlyPriceUsd;
    const udemy97CouponMonthlyUsd = Math.round(directCourseGrossMonthly * 0.97 + udemySubNetMonthly * 0.5);

    // 3. Skool $99/mo Pro + 2.9%+$0.30 processing + 40% lifetime recurring affiliate ($39.60/mo per referred $99 Pro creator)
    const skoolSubGrossMonthly = convertedMembers * communityMonthlyPriceUsd;
    const skoolProcessingFees = skoolSubGrossMonthly * 0.029 + convertedMembers * 0.30;
    const skoolAffiliateMonthly = referredProCreators * (99 * 0.40); // $39.60/mo each
    const skoolNetMonthlyUsd = Math.round(
      skoolSubGrossMonthly - skoolProcessingFees - 99 + skoolAffiliateMonthly
    );

    // 4. Circle Professional ($89/mo + 2.9%+$0.30 Stripe processing, 0% platform cut)
    const circleProcessingFees = skoolSubGrossMonthly * 0.029 + convertedMembers * 0.30;
    const circleNetMonthlyUsd = Math.round(skoolSubGrossMonthly - circleProcessingFees - 89);

    // Required conversion rate on Skool to match 2x Udemy Status Quo
    const target2xNet = udemyStatusQuoMonthlyUsd * 2 + 99 - skoolAffiliateMonthly;
    const netPerMember = Math.max(1, communityMonthlyPriceUsd * (1 - 0.029) - 0.30);
    const membersFor2x = Math.max(1, Math.ceil(target2xNet / netPerMember));
    const conversionPctFor2x = Number(((membersFor2x / activeStudentList) * 100).toFixed(2));

    return {
      convertedMembers,
      communityMonthlyPriceUsd,
      referredProCreators,
      skoolAffiliateMonthlyUsd: Number(skoolAffiliateMonthly.toFixed(2)),
      udemyStatusQuoMonthlyUsd,
      udemyStatusQuoAnnualUsd: udemyStatusQuoMonthlyUsd * 12,
      udemy97CouponMonthlyUsd,
      udemy97CouponAnnualUsd: udemy97CouponMonthlyUsd * 12,
      skoolNetMonthlyUsd,
      skoolNetAnnualUsd: skoolNetMonthlyUsd * 12,
      circleNetMonthlyUsd,
      circleNetAnnualUsd: circleNetMonthlyUsd * 12,
      annualGainSkoolVsUdemyUsd: (skoolNetMonthlyUsd - udemyStatusQuoMonthlyUsd) * 12,
      membersFor2x,
      conversionPctFor2x
    };
  }

  // (c) Atlassian Connect Jan 31, 2027 EoL & 25% Commission vs. Pure-Forge 0% Commission + Seat-Matching
  function calculateAtlassianForge(input) {
    const currentAppSeatsBilled = Math.max(10, Number(input.currentAppSeatsBilled) || 400);
    const hostParentInstanceSeats = Math.max(currentAppSeatsBilled, Number(input.hostParentInstanceSeats) || 1200);
    const monthlyPerSeatPriceUsd = Math.max(0.25, Number(input.monthlyPerSeatPriceUsd) || 3.5);
    const customerInstalls = Math.max(1, Math.round(Number(input.customerInstalls) || 18));
    const legacyConnectInfraMonthlyUsd = Math.max(0, Number(input.legacyConnectInfraMonthlyUsd) || 1450);
    const migrationEngCostUsd = Math.max(0, Number(input.migrationEngCostUsd) || 18000);
    const referenceDate = input.referenceDate || "2026-12-17";

    // Legacy Connect: bills currentAppSeatsBilled * installs, faces 25% standard Connect/non-incentive commission + self-hosted AWS/SOC2 infra
    const connectAnnualGrossUsd = currentAppSeatsBilled * monthlyPerSeatPriceUsd * 12 * customerInstalls;
    const connectCommissionUsd = connectAnnualGrossUsd * 0.25;
    const connectInfraAnnualUsd = legacyConnectInfraMonthlyUsd * 12;
    const connectNetAnnualUsd = Math.round(connectAnnualGrossUsd - connectCommissionUsd - connectInfraAnnualUsd);

    // Pure-Forge ("Runs on Atlassian"):
    // Host-tier seat matching bills full hostParentInstanceSeats with standard progressive enterprise volume discount (65% blended realization on expanded seats)
    const expandedSeats = hostParentInstanceSeats - currentAppSeatsBilled;
    const effectiveBilledSeatEquiv = currentAppSeatsBilled + expandedSeats * 0.65;
    const forgeAnnualGrossUsd = effectiveBilledSeatEquiv * monthlyPerSeatPriceUsd * 12 * customerInstalls;
    // 0% commission on eligible first $1M Pure-Forge incentive tier, 15% above $1M
    const forgeCommissionUsd = Math.max(0, forgeAnnualGrossUsd - 1000000) * 0.15;
    // Minimal Forge overage above free tier (~$0.035/seat/yr at scale)
    const forgeOverageAnnualUsd = Math.max(0, (hostParentInstanceSeats * customerInstalls - 5000) * 0.04);
    const forgeNetAnnualUsd = Math.round(forgeAnnualGrossUsd - forgeCommissionUsd - forgeOverageAnnualUsd);

    const annualNetUpliftUsd = forgeNetAnnualUsd - connectNetAnnualUsd;
    const paybackMonths =
      annualNetUpliftUsd > 0
        ? Number(((migrationEngCostUsd / annualNetUpliftUsd) * 12).toFixed(1))
        : null;

    return {
      referenceDate,
      eolDate: "2027-01-31",
      daysUntilConnectEol: daysUntil(referenceDate, "2027-01-31"),
      connectAnnualGrossUsd: Math.round(connectAnnualGrossUsd),
      connectCommissionUsd: Math.round(connectCommissionUsd),
      connectInfraAnnualUsd: Math.round(connectInfraAnnualUsd),
      connectNetAnnualUsd,
      forgeAnnualGrossUsd: Math.round(forgeAnnualGrossUsd),
      forgeCommissionUsd: Math.round(forgeCommissionUsd),
      forgeOverageAnnualUsd: Math.round(forgeOverageAnnualUsd),
      forgeNetAnnualUsd,
      annualNetUpliftUsd,
      threeYearNetGainAfterMigrationUsd: annualNetUpliftUsd * 3 - migrationEngCostUsd,
      paybackMonths
    };
  }

  // (d) Vacasa / Casago Full-Service STR (40%-50% Stacked Fee Drag) vs. Half-Service (10%) & AI Self-Managed (TIDY 3.9%)
  function calculateVacasaStrExit(input) {
    const annualNightlyRentGrossUsd = Math.max(5000, Number(input.annualNightlyRentGrossUsd) || 85000);
    const turnoversPerYear = Math.max(1, Math.round(Number(input.turnoversPerYear) || 42));
    const actualCleanerCostPerTurnUsd = Math.max(40, Number(input.actualCleanerCostPerTurnUsd) || 165);
    const vacasaNominalMgmtPct = Math.min(45, Math.max(18, Number(input.vacasaNominalMgmtPct) || 30)) / 100;
    const guestBookingAdminSpreadPct = Math.min(20, Math.max(5, Number(input.guestBookingAdminSpreadPct) || 12)) / 100;
    const cleanerMarkupSpreadPct = Math.min(60, Math.max(10, Number(input.cleanerMarkupSpreadPct) || 32)) / 100;
    const capRatePct = Math.min(15, Math.max(3, Number(input.capRatePct) || 7.0)) / 100;

    const baseCleaningPassThrough = turnoversPerYear * actualCleanerCostPerTurnUsd;
    const vacasaCleaningMarkupUsd = baseCleaningPassThrough * cleanerMarkupSpreadPct;
    const guestAdminFeeCaptureUsd = annualNightlyRentGrossUsd * guestBookingAdminSpreadPct;
    const totalGuestOutlayExCleanCost =
      annualNightlyRentGrossUsd + guestAdminFeeCaptureUsd + vacasaCleaningMarkupUsd;

    // 1. Vacasa / Casago Legacy Full-Service
    const vacasaMgmtCommissionUsd = annualNightlyRentGrossUsd * vacasaNominalMgmtPct;
    const vacasaMaintenanceLinenNickelDimeUsd = turnoversPerYear * 28;
    const vacasaTotalFeeCaptureUsd = Math.round(
      vacasaMgmtCommissionUsd +
        guestAdminFeeCaptureUsd +
        vacasaCleaningMarkupUsd +
        vacasaMaintenanceLinenNickelDimeUsd
    );
    const vacasaStackedDragPct = Number(
      ((vacasaTotalFeeCaptureUsd / totalGuestOutlayExCleanCost) * 100).toFixed(1)
    );
    const vacasaOwnerNetUsd = Math.round(
      totalGuestOutlayExCleanCost - vacasaTotalFeeCaptureUsd
    );

    // 2. Half-Service Co-Host / Marketing Manager (10% management fee, owner recaptures guest fee & pays cleaner at cost)
    const recapturedGrossRevenue = annualNightlyRentGrossUsd * (1 + guestBookingAdminSpreadPct * 0.65);
    const halfServiceFeeUsd = Math.round(recapturedGrossRevenue * 0.10 + recapturedGrossRevenue * 0.03); // 10% mgr + 3% OTA host fee
    const halfServiceOwnerNetUsd = Math.round(recapturedGrossRevenue - halfServiceFeeUsd);

    // 3. AI Self-Managed Stack (TIDY 3.9% dispatch/turnover automation + $55/mo PMS/PriceLabs + 3% payment/OTA fee)
    const tidyFeeUsd = recapturedGrossRevenue * 0.039;
    const pmsSoftwareAnnualUsd = 55 * 12;
    const directProcessingAnnualUsd = recapturedGrossRevenue * 0.03;
    const tidyTotalFeeUsd = Math.round(tidyFeeUsd + pmsSoftwareAnnualUsd + directProcessingAnnualUsd);
    const tidyEffectiveFeePct = Number(((tidyTotalFeeUsd / recapturedGrossRevenue) * 100).toFixed(1));
    const tidyOwnerNetUsd = Math.round(recapturedGrossRevenue - tidyTotalFeeUsd);

    const annualRecoveredCashVsVacasaUsd = tidyOwnerNetUsd - vacasaOwnerNetUsd;
    const fiveYearRecoveredCashUsd = annualRecoveredCashVsVacasaUsd * 5;
    const impliedPropertyValueUpliftUsd = Math.round(annualRecoveredCashVsVacasaUsd / capRatePct);

    return {
      totalGuestOutlayExCleanCost: Math.round(totalGuestOutlayExCleanCost),
      vacasaTotalFeeCaptureUsd,
      vacasaStackedDragPct,
      vacasaOwnerNetUsd,
      halfServiceFeeUsd,
      halfServiceOwnerNetUsd,
      tidyTotalFeeUsd,
      tidyEffectiveFeePct,
      tidyOwnerNetUsd,
      annualRecoveredCashVsVacasaUsd,
      annualRecoveredHalfServiceUsd: halfServiceOwnerNetUsd - vacasaOwnerNetUsd,
      fiveYearRecoveredCashUsd,
      impliedPropertyValueUpliftUsd
    };
  }

  return {
    daysUntil,
    calculateLemonSqueezyMoR,
    mapLemonSqueezyWebhook,
    calculateUdemyMigration,
    calculateAtlassianForge,
    calculateVacasaStrExit
  };
});
