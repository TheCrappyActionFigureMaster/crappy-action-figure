---
title: "cg - Frustum culling"
date: 2026-05-10T14:10:00+08:00
categories: [note]
placeholder: true
---

Before drawing, check each object's bounding volume against the six planes of the view frustum. Anything fully outside one plane is invisible and can be skipped.
