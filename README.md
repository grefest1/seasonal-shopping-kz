# Season Match KZ

**Can a seasonal shopping assistant ask the right question before recommending an item?**

A Kazakh-language browser demo with Kazakh, Russian, and mixed-language query recognition. It explores seasonal shopping in Kazakhstan: winter footwear in Astana, a raincoat in Almaty, a fan in Shymkent, and a school backpack in Karaganda. These are illustrative scenarios, not estimates of demand. The catalog contains 12 fictional stock keeping units (SKUs), fictional prices in tenge, and fictional city-level delivery times. No catalog API, scraped listings, accounts, purchases, or weather forecasts. A user-initiated link opens the real Kaspi search with a category keyword and, where applicable, a valid size.

## Try it

**[Open the live demo](https://season-match-kz.closedalbatross6.chatgpt.site)** (no download or sign-in). The entire demo interface, from scenario cards to results and sample products, is in Kazakh. The query parser still accepts selected patterns in Kazakh, Russian, and mixed-language phrases.

Open `docs/index.html` in a browser. Select a scenario, edit the request, and compare calculation by lowest price with the constraint-aware assistant. A season is required context and shows an illustrative category; it does not assert live product popularity or change the eligible products within a selected category. For the Astana scenario, enter size 39 and compare the choices. Try 42 for a deliberate no-match example. Once the request is complete, use **Kaspi дүкенінен іздеу** to open Kaspi search. Check your city, current price, availability, and delivery directly in Kaspi. The demo does not pass account details, budget, or delivery constraints and never reads back search results.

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
2. Ask one question if an important field is missing: city, season, category, budget limit, deadline, or a size where applicable.
3. Check size, price and the demo delivery time before recommending. Show rejected products and reasons. Never relax a constraint without the shopper's input.
4. Show a naive baseline: cheapest item in the category, before those checks. It is there for comparison, not as a recommendation.

Run the checks with `node --test test_engine.js` (Node.js 18 or newer). No dependencies or network calls.

## Next research step

Compare the rules with a small supervised classifier for “ask or answer” on separately labelled Russian, Kazakh, and mixed-language queries. Split by scenario/template group to avoid teaching on near duplicates of the evaluation prompts. Report unnecessary follow-up rate, overconfident answer rate when key information is missing, and results per language slice. The classifier and evaluation are **not implemented in this first version**. Even if a learned model is added, deterministic stock, budget and deadline checks should remain.

### Context

- [Kazhydromet: Climate of Kazakhstan](https://www.kazhydromet.kz/en/klimat/klimat-kazahstana)
- [Kaspi Guide: delivery times depend on destination city](https://guide.kaspi.kz/partner/ru/shop/delivery/shipping/q2291)

Independent portfolio prototype, not affiliated with Kaspi.kz. Do not enter private details or treat sample prices and delivery estimates as offers.
