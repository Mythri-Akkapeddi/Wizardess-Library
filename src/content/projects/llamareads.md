---
title: "LlamaReads"
description: "A document question-answering experiment using a local language model and retrieval-augmented generation."
volume: 3
order: 10
status: "Learning project"
tags: ["project", "RAG", "LangChain", "Ollama", "PDF", "NLP"]
links:
  - label: "GitHub repository"
    url: "https://github.com/Mythri-Akkapeddi/LlamaReads"
---

<!-- ## Overview

A document question-answering experiment using a local language model and retrieval-augmented generation. -->

---

## Approach

The pipeline loads and splits a PDF, embeds its pages with Ollama embeddings, retrieves relevant context through an in-memory vector store and uses a LangChain prompt and a local Llama model to answer questions.
