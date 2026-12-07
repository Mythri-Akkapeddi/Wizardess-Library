---
title: "Lex-RAG India"
description: "Lex-RAG India is a contract and NDA clause-analysis prototype. It retrieves examples from a custom Indian contract dataset and uses a language model to generate a risk category, risk level and plain-language explanation."
volume: 1
order: 20
status: "Prototype"
tags: ["project", "RAG", "NLP", "FAISS", "Sentence Transformers", "Streamlit", "legal technology"]
links:
  - label: "GitHub repository"
    url: "https://github.com/Mythri-Akkapeddi/LexRAG_India"
---

<!-- ## Overview

Lex-RAG India is a contract and NDA clause-analysis prototype. It retrieves examples from a custom Indian contract dataset and uses a language model to generate a risk category, risk level and plain-language explanation. -->

---

## Pipeline

The Streamlit interface accepts PDF, DOCX and TXT files. Text extraction and heuristic splitting produce clauses, which are embedded using Sentence Transformers and matched against a FAISS index of labelled examples. Retrieved clause metadata is supplied as context to a locally served Ollama model.

---

## Limits

Clause boundaries depend on simple heuristics, and generated responses may be incorrect or fail JSON parsing. This is an exploratory technical prototype, not legal advice; professional review and rigorous evaluation are needed before any consequential use.
