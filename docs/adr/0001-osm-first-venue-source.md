# 1. OpenStreetMap first as the venue source

Date: 2026-12-09

## Status

Accepted. Supersedes the README's original choice of Google Places as the base list.

## Context

v1 must run at no cost. Google Places has free monthly usage caps, but a key needs a billing account with a card on file, and anything over the caps is charged. OpenStreetMap data is free through the Overpass API and needs no key.

## Decision

Build the v1 venue list from OpenStreetMap (`amenity=restaurant|cafe|fast_food|food_court|bar|pub` across Greater Sydney). The venue model stays source-agnostic and keeps a nullable `google_place_id`, so Google Places can be added later for photos, ratings and hours.

## Consequences

- No running cost and no card needed.
- Patchier data: hours, cuisine and photos are often missing, so the UI must handle missing fields.
- ODbL requires visible OSM attribution on the map and the about page.
