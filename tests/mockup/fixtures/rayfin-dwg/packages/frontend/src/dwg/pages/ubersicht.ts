// erzeugt von `dwg app page` aus der App-Spec „Vertrieb dwg“, nicht von Hand ändern.
import type { DwgPageSpec } from '../dwg-page';

export const page: DwgPageSpec = {
  "name": "Übersicht",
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
    "'Datum'[Jahr]": "int64",
    "'Datum'[Monat]": "string",
    "'Kunde'[Kunde]": "string",
    "'Region'[Region]": "string"
  },
  "tiles": [
    {
      "id": "kpi",
      "visual": "chartkitchen",
      "rect": [
        336,
        132,
        500,
        200
      ],
      "title": "Umsatz",
      "bindings": {
        "category": "'Datum'[Jahr]",
        "actual": "'Kennzahlen'[Umsatz]",
        "previousYear": "'Kennzahlen'[Umsatz VJ]"
      },
      "objects": {
        "chart": {
          "orientation": "cards"
        }
      },
      "formats": {
        "[actual]": "#,##0",
        "[previousYear]": "#,##0"
      }
    },
    {
      "id": "monat",
      "visual": "chartkitchen",
      "rect": [
        852,
        132,
        1032,
        420
      ],
      "title": "Umsatz je Monat",
      "bindings": {
        "category": "'Datum'[Monat]",
        "actual": "'Kennzahlen'[Umsatz]",
        "previousYear": "'Kennzahlen'[Umsatz VJ]"
      },
      "objects": {
        "chart": {
          "orientation": "columns"
        }
      },
      "formats": {
        "[actual]": "#,##0",
        "[previousYear]": "#,##0"
      }
    },
    {
      "id": "kunden",
      "visual": "table",
      "rect": [
        336,
        348,
        500,
        660
      ],
      "title": "Kunden",
      "bindings": {
        "rows": [
          "'Kunde'[Kunde]"
        ],
        "values": [
          "'Kennzahlen'[Umsatz]"
        ]
      },
      "formats": {
        "[v1]": "#,##0"
      }
    }
  ]
};
