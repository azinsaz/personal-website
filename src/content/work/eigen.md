---
title: "Eigen FinTech"
lede: "An algorithmic quantitative trading firm I founded in 2021. It researches systematic strategies and runs them live, around the clock, on a platform we built ourselves."
description: "Eigen FinTech, the algorithmic quantitative trading firm Ali Zinsaz founded in 2021: the research and live-trading platform and the team behind it."
updated: "2026-12-03"
---

## What it is

Eigen FinTech is a quantitative finance firm working where AI meets capital markets. Strategies
are written as code, tested against history, and run live by software, 24/7, with no
discretionary calls in the moment.

## From one person to a team

It started as me writing code after hours. It is now a team of seven specialists, most of them
PhDs and postdocs in mathematics, physics and statistics. This page is about the engineering
underneath their work, the part I built and lead.

## One platform, from research to live trading

The core is a single Python monorepo that covers the whole path: market data ingestion, signal
generation, backtesting and live order execution, across multiple assets, markets and time
intervals.

- **Data:** scheduled jobs pull price data, fill gaps, adjust for splits, flag suspicious spikes
  and keep exchange calendars, so every strategy sees the same clean history.
- **Execution:** a long-running trading service treats the exchange as the source of truth and
  reconciles against it every time it starts. Independent risk checks run before any order goes
  out, and a heartbeat makes a stuck process fail its health check, so it restarts instead of
  hanging.
- **One codebase for research and production:** strategy logic is pure computation with no
  database access, so a backtest runs exactly the code that trades.
- **Infrastructure as code:** it runs on Google Cloud (Cloud Run jobs and services, Cloud SQL for
  PostgreSQL), defined in Terraform and deployed through CI.

## Not fooling ourselves

In quantitative research the hard part is not finding a backtest that looks good. It is knowing
whether it is real. A lot of the platform exists to check the research:

- **Look-ahead bias, found and fixed.** Signal-confirmation helpers were reading bars from the
  future, so backtests passed signals that could never fire live. Now a backtest only sees what
  the market had shown at that moment.
- **Golden-dataset checks.** Backtest results are compared against reference calculations that
  share no code with the engine, so a bug cannot agree with itself. Building them surfaced two
  defects.
- **Walk-forward testing,** with a gap between training and test windows, near-duplicate trials
  collapsed into one, and a statistical bar that accounts for how many ideas were tried before
  anything is promoted.
- **Build versus buy.** We compared our stack with the main open-source trading engines and chose
  to keep and harden our own.

## Eigen 2.0

The first version grew as separate services and repositories. In 2026 I rebuilt it as one
monorepo with shared tooling and moved the infrastructure to Google Cloud.

## AI in the workflow

The team works with AI agents every day. I built internal Claude Code plugins for engineering,
product and quant work, with guardrails that ask before anything could touch production, and a
wiki written for agents as much as for people.

*This page describes engineering. It is not investment advice or an offer of any kind, and it
leaves out returns, capital and strategy details.*
