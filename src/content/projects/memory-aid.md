---
title: "MemoryAid"
description: "MemoryAid is an experimental assistive project exploring identity assistance and reminders for people experiencing memory-related challenges."
volume: 2
order: 20
status: "Prototype"
tags: ["project", "accessibility", "computer vision", "face recognition", "speech", "reminders"]
links:
  - label: "GitHub repository"
    url: "https://github.com/Mythri-Akkapeddi/Memory_Aid_Dementia"
---

<!-- ## Overview

MemoryAid is an experimental assistive project exploring identity assistance and reminders for people experiencing memory-related challenges. -->

---

## Implemented components

The prototype includes face recognition, voice interaction and reminder alerts. Its face-recognition code encodes known faces, stores their embeddings locally and compares webcam detections with the stored examples using OpenCV and the face_recognition library.

---

## Limits

Face recognition can misidentify people or fail to recognize them. The project is a prototype, not a clinically validated care system. Consent, privacy and dependable human oversight matter when handling face images and reminders.
