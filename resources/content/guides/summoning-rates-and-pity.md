---
title: Summoning: rates and pity
summary: The exact odds, the guaranteed legendary and what duplicates turn into.
order: 3
image: /art/scenes/summon.webp
---
Heroes come from the summon stone. These are the exact odds the game uses for every summon.

## Drop rates

| Rarity | Chance |
| --- | --- |
| Legendary | {{ progression.summon.rates.legendary }}% |
| Epic | {{ progression.summon.rates.epic }}% |
| Rare | {{ progression.summon.rates.rare }}% |
| Common | {{ progression.summon.rates.common }}% |

## Guarantees

- Your **first summon** is free and always gives an epic hero.
- A **×10 summon** always contains at least one rare or better hero.
- **Pity:** a legendary hero is guaranteed by the {{ progression.summon.pity }}th summon. The counter resets when you get a legendary.

## Duplicates

Summoning a hero you already own adds a **star** to that hero, up to {{ progression.summon.max_stars }} stars. Each star makes the hero stronger. Beyond {{ progression.summon.max_stars }} stars a duplicate turns into {{ progression.summon.duplicate_gold }} gold.

## Scrolls

One summon costs one scroll. Scrolls come from Thursday's expedition and from Arena tokens ({{ modes.arena.tokens_per_scroll }} tokens per scroll), and you can buy them with crystals: {{ progression.summon.crystals_per_scroll }} crystals per scroll.
