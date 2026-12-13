# Season Match KZ

**Can a seasonal shopping assistant ask the right question before recommending an item?**

A Kazakh-language browser demo with Kazakh, Russian, and mixed-language query recognition. It explores seasonal shopping in Kazakhstan: winter footwear, a raincoat, a fan, and a school backpack, all for Astana. These are illustrative scenarios, not estimates of demand. The catalog contains 12 fictional stock keeping units (SKUs), fictional prices in tenge, and fictional city-level delivery times. No catalog API, scraped listings, accounts, purchases, or weather forecasts. A user-initiated link opens the real Kaspi search with a category keyword and, where applicable, a valid size and selected predefined attributes.

## Try it

**[Open the live demo](https://season-match-kz.closedalbatross6.chatgpt.site)** (no download or sign-in). The entire demo interface, from scenario cards to results and sample products, is in Kazakh. The query parser still accepts selected patterns in Kazakh, Russian, and mixed-language phrases.

Open `docs/index.html` in a browser. Select a scenario, edit the request, and compare calculation by lowest price with the constraint-aware assistant. A season is required context and shows an illustrative category; it does not assert live product popularity or change the eligible products within a selected category. For the Astana scenario, enter size 39 and compare the choices. Try 42 for a deliberate no-match example. Once the request is complete, use **Kaspi дүкенінен іздеу** to open Kaspi search. Check your city, current price, availability, and delivery directly in Kaspi. The demo does not pass account details, budget, or delivery constraints and never reads back search results.

## What to wear tomorrow

The home page names Astana and shows an illustrated globe with its station marker. The tomorrow panel uses the next calendar day in Astana, current daily low/high, and optional wind and precipitation data from the same [Open-Meteo forecast](https://open-meteo.com/en/docs). It uses explicit clothing rules and browser-local wardrobe checkmarks to distinguish owned garments from suggestions. No forecast, temperatures, or ownership are inferred when a required value is missing.

## Astana-only form and wardrobe checklist

The shopping interface has no city input. The four presets use Astana, with a prominent clothing-section choice (women, men, unisex or any). Each illustrated outfit lets the visitor mark the items already in their wardrobe. Once an item is marked, the missing items appear with category-specific Kaspi search links. Checks are saved on that browser only, separately by season and clothing section, and can be cleared. No user account or server storage is used.

## Four-season outfit guide

Eight illustrated example looks cover women's and men's clothes for the four seasons. Notes cover base layers, warm outerwear, rain protection, leggings and snow gaiters. The original vector drawings and outfit suggestions are editorial, not medical or weather forecasts. Each look links to a relevant Pinterest search; there are no scraped boards, images or popularity claims. When applicable a look can fill the season, category and clothing section in the shopping form. Women's and men's selection each include unisex products; selecting unisex shows only unisex items. The selection describes the product line, not the user's gender.

## Astana planning calendar and live handoffs

- The twelve monthly values are Astana station **monthly mean air temperatures, 1991–2020**, from [Table 2 of the Yesil River Basin study](https://www.mdpi.com/2071-1050/15/22/15745). These are climate normals, not forecasts. Seasonal suggestions are editorial, not popularity claims.
- The optional three-day forecast uses fixed Astana coordinates and [Open-Meteo](https://open-meteo.com/en/docs) only when requested. No personal fields are sent. [Kazhydromet’s forecast](https://www.kazhydromet.kz/weather/in_city_7_days/20/0) remains available as a link.
- Optional attributes are enforced against the fictional catalog in addition to size, price, delivery and city. Sort matches by price or demo delivery time. Category, clothing section, valid size, and predefined feature keywords are passed to Kaspi on click; the user still verifies real filters, price and availability in the store.
- The Google Trends link opens search interest in Kazakhstan for the relevant category. The project does not fetch real demand, search volumes, Kaspi sales data or a current ranking.

## Decision rules

```mermaid
flowchart LR
  Q[Shopping request] --> C{Missing required field?}
  C -->|Yes| A[Ask one question]
  C -->|No| F{Any catalog item fits?}
  F -->|Yes| R[Show matches and reasons]
  F -->|No| N[Say no match]
```

1. Recognize selected words in Russian, Kazakh or mixed text. The browser exposes all extracted fields for review. Ambiguous cities or categories are left blank.
2. Ask one question if an important field is missing: season, category, budget limit, deadline, or a size where applicable. The web interface fixes the city to Astana.
3. Check size, price and the demo delivery time before recommending. Show rejected products and reasons. Never relax a constraint without the shopper's input.
4. Show a naive baseline: cheapest item in the category, before those checks. It is there for comparison, not as a recommendation.

Run the checks with `node --test test_engine.js` (Node.js 18 or newer). No dependencies or network calls.

## Next research step

Compare the rules with a small supervised classifier for “ask or answer” on separately labelled Russian, Kazakh, and mixed-language queries. Split by scenario/template group to avoid teaching on near duplicates of the evaluation prompts. Report unnecessary follow-up rate, overconfident answer rate when key information is missing, and results per language slice. The classifier and evaluation are **not implemented in this first version**. Even if a learned model is added, deterministic stock, budget and deadline checks should remain.

### Context

- [Kazhydromet: Climate of Kazakhstan](https://www.kazhydromet.kz/en/klimat/klimat-kazahstana)
- [Kaspi Guide: delivery times depend on destination city](https://guide.kaspi.kz/partner/ru/shop/delivery/shipping/q2291)

Independent portfolio prototype, not affiliated with Kaspi.kz. Do not enter private details or treat sample prices and delivery estimates as offers.
