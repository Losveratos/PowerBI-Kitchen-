"""Erste Datei der Testsuche (alphabetisch): setzt die Testumgebung für alle folgenden Module (siehe umgebung.py)."""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import umgebung  # noqa: E402,F401


class Umgebung(unittest.TestCase):
    def test_salt_file_in_temp(self):
        self.assertIn("FABSCAN_SALZ_DATEI", os.environ)
