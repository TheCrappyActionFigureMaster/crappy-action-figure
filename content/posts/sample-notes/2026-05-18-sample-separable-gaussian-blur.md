---
title: "cg - Separable Gaussian blur"
date: 2026-05-18T15:30:00+08:00
categories: [note]
placeholder: true
---

A 2D Gaussian blur can be split into a horizontal pass and a vertical pass. A kernel of width N then needs 2N samples per pixel instead of N squared.
