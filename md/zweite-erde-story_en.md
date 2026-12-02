# Searching for a Second Earth: 6,470 Planets Put to the Test

> 6,470 confirmed exoplanets from the NASA Exoplanet Archive, checked against six exclusion limits. A Monte Carlo model shows how certain each verdict is: 6,152 planets are certainly excluded, 33 are not excluded. Too much gravity is almost never the reason.

- **Source:** https://datenwgknowledgekitchen.com/zweite-erde-story_en.html (German original: https://datenwgknowledgekitchen.com/zweite-erde-story.html)
- **Author:** Michael Tenner · Daten-WG Knowledge Kitchen
- **Extracted from:** `zweite-erde-story_en.html` (text from `zweite-erde/story_template.html` with the English strings from `zweite-erde/i18n/`, numbers from `zweite-erde/data/story_data.json`) · as of 2026-12
- **How to cite:** Michael Tenner, Daten-WG Knowledge Kitchen, https://datenwgknowledgekitchen.com/zweite-erde-story_en.html. Please give the retrieval date. Reuse with attribution is welcome.
- **Note for agents:** This Markdown version summarizes the story. The Planet Sieve (each planet a dot, sortable into bins, down to the list), the shortlist as cards, the planet atlas and all charts exist only in the HTML version. The sieve is also available as a page of its own at https://datenwgknowledgekitchen.com/zweite-erde-analyse_en.html. The German version is at /md/zweite-erde-story.md.
- **Data basis:** NASA Exoplanet Archive, table “Planetary Systems Composite Parameters” (DOI 10.26133/NEA13), cut-off 15 November 2026, retrieved on 1 December 2026. On that day the archive listed 6,473 planets; 3 of them were published only after the cut-off and are left out.
- **Occasion:** Round 2 of the Power BI Dataviz World Champs 2027 with the theme “Find Us a Second Earth!”. The organizers' file was not available; the same source was retrieved directly, so individual values may differ.

## Key figures

| Figure | Value |
|---|---|
| Confirmed planets tested | 6,470 |
| certainly excluded | 6,152 |
| unlikely | 138 |
| not assessable | 147 |
| not excluded (candidates) | 33 |
| Shortlist | 13 |
| Draws in the uncertainty model | 4,000 |
| nearest candidate | 4.2 light-years away |

“Certainly excluded” refers to the measurement errors, not to the limits themselves: even allowing for errors in the measured values, the planet stays out (a limit is violated in at least 95% of the draws). A candidate is “not excluded”, not “habitable”. The “chance” in the model is the share of versions without exclusion and with a rocky planet; it is not a probability of habitability. The number of candidates depends on the assumption about when a planet stops being rocky: 23 with the strict assumption, 33 with the base assumption, 51 with the generous one.

## The six exclusion limits

| Criterion | Limit | certainly violated | only reason |
|---|---|---|---|
| too hot | mean insolation above the “Recent Venus” limit | 5,343 | 2,582 |
| no solid ground | above 3 Earth radii, above 25 Earth masses or, where density is measured, below 2.8 g/cm³ at more than 1.8 Earth radii | 2,514 | 145 |
| gravity | above 4 g | 530 | 0 |
| star | pulsar, white dwarf, giant or subgiant; star temperature above 7200 K or below 2300 K | 420 | 7 |
| too cold | mean insolation below the “Early Mars” limit | 358 | 20 |
| airless | insolation above ten times the “Cosmic Shoreline” | 271 | 0 |

A planet can violate several limits. “Only reason” means: this criterion is certainly violated, every other one with less than 50%.

## What the story shows

- **The sieve.** Of the planets that can be drawn in the picture, 1,127 remain after “too hot”, 364 after “no solid ground” and 318 after all limits. In the sieve each planet counts only once, at the first limit in the order too hot, no solid ground, too cold, star, gravity, airless.
- **Gravity is almost never the reason.** Of the 530 planets with certainly more than 4 g, almost all are gas giants or brown dwarfs. Not a single planet fails on gravity alone. No planet that is certainly rocky lies certainly above 4 g.
- **What the catalog sees.** Transit and radial velocity measurements preferentially find large, hot planets close to their star. The high share of “too hot” planets describes the catalog, not the Milky Way.
- **33 candidates.** Almost all orbit red dwarfs. Only 5 have both radius and mass measured; for the others gravity is an estimate with a wide range.
- **Ranking.** A score built from five sub-scores (climate, atmosphere, gravity, orbit, star) as a weighted geometric mean. TOI-700 d, LHS 1140 b, Wolf 1069 b, GJ 1061 d and GJ 1002 c lead. One open question, the atmosphere score, rests on a preprint (evidence level C); that is why the ranking is also shown without it.
- **Shortlist.** The cards show chance, quality with its range and the five sub-scores. The preset is the proposal where the sieve ends: tier A and an expected score of at least 50 even in the least favorable of the six calculations, which gives 13 planets.

## Limitations of the analysis

- The selection in the catalog is biased; it does not depict the galaxy.
- The 95% threshold, the weights and the curves are our choices and are laid open in the assumptions.
- Implausible catalog values (density above 20 g/cm³ at under 100 Earth masses) are left out of the gravity analyses.
- No second Earth was found. The story says where humans certainly cannot live and what is not excluded.

## Reproducibility

Pipeline and assumptions are in the repository under [zweite-erde/](https://github.com/Losveratos/PowerBI-Kitchen-/tree/main/zweite-erde). The Power BI report for the story (five pages, built-in visuals only) is there under `powerbi/`.
