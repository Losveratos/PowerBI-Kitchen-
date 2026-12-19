// erzeugt von `dwg app page` aus der App-Spec „Vertrieb dwg“, nicht von Hand ändern.
import type { DwgPageSpec } from '../dwg-page';

export const page: DwgPageSpec = {
  "name": "Regionen",
  "width": 1920,
  "height": 1080,
  "zones": {
    "header": {
      "x": 0,
      "y": 0,
      "w": 1920,
      "h": 96
    },
    "filter": {
      "x": 0,
      "y": 96,
      "w": 300,
      "h": 948
    },
    "footer": {
      "x": 0,
      "y": 1044,
      "w": 1920,
      "h": 36
    },
    "content": {
      "x": 327,
      "y": 123,
      "w": 1566,
      "h": 894
    }
  },
  "filters": [],
  "columnTypes": {
    "'Region'[Region]": "string"
  },
  "tiles": [
    {
      "id": "reg",
      "visual": "chartkitchen",
      "rect": [
        336,
        132,
        1548,
        876
      ],
      "title": "Umsatz je Region",
      "bindings": {
        "category": "'Region'[Region]",
        "actual": "'Kennzahlen'[Umsatz]",
        "plan": "'Kennzahlen'[Umsatz Plan]"
      },
      "objects": {
        "chart": {
          "orientation": "bars"
        }
      },
      "formats": {
        "[actual]": "#,##0",
        "[plan]": "#,##0"
      }
    }
  ]
};
