"""Testumgebung: Pseudonym-Salz aus einer Datei im Temp-Ordner, damit Tests nichts unter ~/.fabscan anlegen.

Wird von test_aaa_umgebung.py (erste Datei der Testsuche) und von einzelnen Testmodulen importiert."""
import os
import tempfile

os.environ.setdefault("FABSCAN_SALZ_DATEI", os.path.join(tempfile.gettempdir(), "fabscan-test-pseudonym-salz"))
