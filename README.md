# Token Launch Radar

[![make.fun competition](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/linjiangyu52-coder/makefun-token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/linjiangyu52-coder/makefun-token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01)

Entry for the make.fun competition
[Build the best token launch radar](https://make.fun/bounty/token-radar-01).

A radar for protocols that record no token yet: it reads the sealed
DefiLlama snapshot, keeps every pre-token protocol that is not a wrapped,
staked or bridged product of a token that already trades (198 of them,
covering all 40 on the house watchlist and extending below its $50M
floor), and ranks them by implied launch value.

## The model

```
implied value = TVL x category multiple x momentum (7d) x age x chain breadth
```

- **Category multiple** is calibrated, not guessed: the median
  market-cap / TVL of the protocols in the same snapshot whose token
  already trades, per category, with each peer winsorised to [0.005, 2]
  and the category median shrunk toward the global median (0.214x) with
  a prior weight of 8, so a one-comp category cannot price a launch at
  400x its TVL.
- **Momentum** dampens the 7-day TVL change with a sqrt curve, capped
  at +/-40%.
- **Age** rewards years run with no token recorded, log-diminishing.
- **Breadth** rewards live chains.
- **Confidence** scores how much evidence backs each price: comps
  behind the multiple, a known listing date, a reported 7d change,
  and TVL size.

Every row carries a five-step farm plan with a sizing band tied to its
TVL tier, the concrete category action, cadence, gas budget, tracking
rule and exit rule. The dashboard (`dashboard/`) renders the board with
search, category / chain / min-TVL filters, sorting, a watchlist toggle
and a per-protocol detail view showing the price build-up factor by
factor. It renders with no network.

## Run it

Node 22.18 or later, standard library only:

```
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>
```

That writes `out/board.json` (198 ranked rows), `out/dashboard/`
(with its generated `data.js`), `out/screenshots/` and
`out/dossier.json`. The same snapshot bytes always produce the same
output bytes.

Implied value is this radar's own claim, not a prediction that a token
will launch, and the farm plans are a starting plan, not financial
advice.

## License

MIT — see [LICENSE](LICENSE).
