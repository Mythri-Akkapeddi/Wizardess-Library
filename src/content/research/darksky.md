---
title: "DarkSky-EU: A Spatiotemporal Benchmark for Predicting Owl Occurrence Decline Using Nighttime Lights and Biodiversity Observations Across Europe"
description: "A spatiotemporal study of owl occurrence and nighttime light across Europe."
status: "Accepted and presented"
order: 10
tags: ["research", "ecological machine learning", "artificial light at night", "remote sensing", "XGBoost", "explainable AI", "spatiotemporal modeling"]
links: []
---

___

## Citation and status

**Authors:** Mythri Akkapeddi, Dr. Shilpa Ankalaki  
**Venue:** ICCCMLA 2026, 8th International Conference on Cybernetics, Cognition and Machine Learning Applications.  
**Status:** Accepted and presented; not yet confirmed as published in IEEE Xplore.  
**Role:** First and corresponding author.

___

## Overview

Artificial light at night can affect nocturnal wildlife. This study examines whether satellite nighttime-light measurements and ecological features can help predict year-over-year changes in owl occurrence across Europe. It also asks how much of the predictive signal comes from light-related features compared with prior owl occurrence.

---

## Data and approach

DarkSky-EU combines NOAA VIIRS monthly cloud-free nighttime-light composites with 1.25 million GBIF owl occurrence records. The resulting spatiotemporal panel covers 40,215 10 km grid cells from 2019 to 2025. The target uses an effort-adjusted measure of owl occurrence, acknowledging that changes in observations can reflect changes in reporting effort as well as ecological change.

---

## Models and results

Compared XGBoost, Random Forest and a recurrent GRU using temporal training, validation and test sets. XGBoost achieved a test AUROC of 0.933 on 2024–2025 data; the GRU reached 0.989 on validation and 0.761 on test. These results describe the reported temporal holdout, and do not by themselves establish performance on unseen geographic locations.

---

## Interpreting the findings

Ablation analyses showed that the feature representing prior effort-adjusted owl occurrence dominated prediction; nighttime-light features provided a smaller signal. The brightest nighttime-light quartile had an observed decline rate of 46.9%, compared with 38.8% in the darkest quartile, a difference of 8.1 percentage points.

---

## Limitations and contribution

Occurrence records are affected by where and how people report observations. A temporal split does not eliminate geographic dependence, and association or model explanations do not establish that light caused the observed changes. The work brings together remote sensing, ecological data, temporal evaluation and explainability to examine both predictive performance and the sources of that performance.
