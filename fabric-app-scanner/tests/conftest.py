"""Tests laufen mit festem Salz, damit Pseudonyme gleich bleiben und keine Datei im Home-Ordner entsteht."""
import os

os.environ.setdefault("FABSCAN_PSEUDONYM_SALZ", "fabscan-tests")
