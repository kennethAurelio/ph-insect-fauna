# A Quick View in Philippine Insect Fauna

A lightweight, living digital catalog documenting the insect fauna of the Philippines—starting in Bulacan.

Every specimen featured in this project is photographed **alive and undisturbed** in its natural habitat, logged with its date, locality, habitat notes, and current taxonomic status.

> *"Even when a species is still pending formal identification, putting it on record matters."*

---

## Why This Project Exists

The Philippines is one of the world’s premier biodiversity hotspots, yet there is no single live, real-time national tally of its insects. The best-supported baseline remains roughly 20,940 to 21,000 recorded species—anchored in the 2000 NRCP/Baltazar inventory (20,940 species), of which about 70% (14,625 species) are endemic to the archipelago.

That gap exists due to several ongoing challenges:
- **High endemism across thousands of islands** makes nationwide surveys extraordinarily difficult.
- **Scattered and aging records** locked in out-of-print checklists or foreign museum collections.
- **Shortage of active taxonomists** and accessible, modern digital references focused on local fauna.
- **Under-surveyed everyday habitats**, as expeditions naturally prioritize remote mountains and forests over lowland, suburban, and backyard ecosystems.

This project is an ongoing, non-invasive effort to slowly help document what lives right around us—bridging a personal passion for entomology with computer science.

---

## Features

- **Data-Driven Catalog:** All entries are stored separately in a structured `data.json` file (order, family, scientific name, confidence level, life stage, location, date, and habitat notes).
- **Non-Invasive Field Photography:** Original, *in-situ* digital vouchers preserving ecological context (host plants, camouflage, juvenile stages) rather than pinned specimens.
- **Dynamic Filtering & Search:** Filter entries by taxonomic order or search by common name, family, and location.
- **Open to Pending IDs:** Entries are published honestly—even as *Unidentified* or *Tentative*—and updated as better references or expert input become available.

---

## Project Structure

```text
ph-insect-fauna/
├── index.html      # Main layout and informative homepage
├── style.css       # Clean, responsive styling
├── app.js          # Renders catalog from JSON + handles filters/modal
├── data.json       # Structured specimen entries and metadata
└── images/         # Original field photography (optimized copies for web)