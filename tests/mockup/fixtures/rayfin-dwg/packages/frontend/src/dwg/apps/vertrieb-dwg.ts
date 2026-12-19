// erzeugt von `dwg app page` aus der App-Spec „Vertrieb dwg“, nicht von Hand ändern.
// Einbinden: <DwgShell app={app} connection="vertrieb" isDark={isDark} />
import type { DwgAppSpec } from '../dwg-page';
import { page as p0 } from '../pages/ubersicht';
import { page as p1 } from '../pages/regionen';

export const app: DwgAppSpec = {
  "name": "Vertrieb dwg",
  "resolution": "fullhd",
  "visualHeaders": false,
  "chrome": {
    "header": {
      "on": true,
      "h": 64
    },
    "nav": {
      "on": false,
      "w": 64
    },
    "filter": {
      "on": true,
      "side": "left",
      "w": 200,
      "topH": 56
    },
    "footer": {
      "on": true,
      "h": 24
    }
  },
  "slicers": [
    {
      "label": "Region",
      "column": "'Region'[Region]"
    }
  ],
  "columnTypes": {
    "'Region'[Region]": "string"
  },
  "pages": [p0, p1]
};
