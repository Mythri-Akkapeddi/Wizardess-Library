---
title: "GestureRead"
description: "GestureRead is a Chrome extension for hands-free reading. It uses hand landmarks to translate gestures into controls for scrolling, zoom and page brightnes"
volume: 1
order: 10
status: "In development"
tags: ["project", "computer vision", "accessibility", "MediaPipe", "Chrome extension"]
links:
  - label: "GitHub repository"
    url: "https://github.com/Mythri-Akkapeddi/GestureRead"
---

<!-- ## Overview

GestureRead is a Chrome extension for hands-free reading. It uses hand landmarks to translate gestures into controls for scrolling, zoom and page brightness. -->

---

## Interaction design

MediaPipe hand tracking supplies landmarks for gesture recognition. Temporal smoothing, pose classification, pinch hysteresis and per-gesture cooldowns help reduce noisy detections and unintended interactions.

---

## Engineering and evaluation

The implementation includes calibration and local gesture logging, with Chrome extension components coordinating background, content and user-interface behavior.
