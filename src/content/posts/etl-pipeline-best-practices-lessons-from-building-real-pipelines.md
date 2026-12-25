---
title: "ETL Pipeline Best Practices: Lessons From Building Real Pipelines"
legacyId: "ETL Pipeline Best Practices: Lessons From Building Real Pipelines"
date: "2026-05-20"
tags: ["ETL","Data Engineering","Python","Best Practices","Pipelines"]
excerpt: "ETL sounds simple until you are three weeks in and your pipeline keeps silently dropping rows. Here are the lessons I learned the hard way building production pipelines for real clients."
---

ETL sounds simple on paper. Extract data from somewhere. Transform it. Load it somewhere else. Done.

Then you build your first real pipeline and nothing works the way you expected.

Here is what I have learned after building ETL systems for clients across the US, Canada, and Europe.

## Never Trust the Source Data

This is rule number one. Always.

I have worked with APIs that returned null where they promised a string. Databases with duplicate primary keys. CSV exports with inconsistent date formats across the same column.

Your first transformation step should always be validation. Check types. Check nulls. Check ranges. Log everything that looks wrong before you touch it.

Silent data corruption is the worst kind. Your pipeline succeeds, your dashboard looks fine, and the numbers are quietly wrong.

## Idempotency Is Not Optional

Every pipeline you build should be safe to run twice.

If a job fails halfway and you rerun it, you should get the same result without duplicating or corrupting data. This means using upserts instead of inserts, tracking watermarks for incremental loads, and never assuming a job completed just because it did not throw an error.

I learned this the hard way when a client's sales data got doubled after a retry. Not a fun conversation.

## Log Everything. Monitor More.

A pipeline that runs without alerts is not a healthy pipeline. It is an unmonitored one.

Log row counts at every stage. Log how long each step takes. Set alerts for when a source returns zero rows, because zero rows is almost never correct and almost never raises an exception.

Good observability has saved me from client escalations more times than I can count.

## Modular Beats Monolithic Every Time

When I started, I wrote pipelines as single long scripts. Extract, transform, and load all in one file.

The moment requirements changed, which they always do, the whole thing needed rewriting.

Now I split every pipeline into clear stages. Each stage has one job. Each stage can be tested independently. When something breaks, I know exactly where to look.

dbt enforces this naturally for transformations. For orchestration, Prefect and Dagster make modularity the default.

## Keep Business Logic Out of SQL When You Can

SQL is great for querying. It is terrible for version control, testing, and collaboration when it holds all your business logic.

Move complex transformations into dbt models or Python where you can write unit tests, add documentation, and track changes in Git.

Your future self and your clients will thank you.

## Final Thoughts

Good ETL is boring in the best way. It runs on schedule, loads clean data, and nobody has to think about it.

Getting there takes discipline. Validate early. Build idempotent jobs. Monitor obsessively. Keep things modular.

The pipeline nobody talks about is the one doing its job perfectly.
