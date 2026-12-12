import type { ScRegionName } from '../types/agenda';

export const LIVE_CSV_URL =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vS8YgSU8Tw60yn0J7zFEmxbw6DSdWIbPhVvz8A4ty5GW-VW0Dyf5POPQfBnotM0fN9LqDFio2vKhbmX/pub?gid=0&single=true&output=csv';

export const FALLBACK_JSON_URL = './sample-agendas.json';

export const SC_REGIONS: readonly ScRegionName[] = [
  'Upstate',
  'Midlands',
  'Pee Dee',
  'Lowcountry',
] as const;

/**
 * Official 4-region South Carolina jurisdiction mapping covering City of Columbia,
 * City of Greenville, and all 46 South Carolina counties.
 */
export const REGION_JURISDICTIONS: Record<ScRegionName, readonly string[]> = {
  Upstate: [
    'City of Greenville',
    'Abbeville County',
    'Anderson County',
    'Cherokee County',
    'Greenville County',
    'Greenwood County',
    'Laurens County',
    'McCormick County',
    'Oconee County',
    'Pickens County',
    'Spartanburg County',
    'Union County',
  ],
  Midlands: [
    'City of Columbia',
    'Aiken County',
    'Barnwell County',
    'Chester County',
    'Edgefield County',
    'Fairfield County',
    'Kershaw County',
    'Lancaster County',
    'Lexington County',
    'Newberry County',
    'Richland County',
    'Saluda County',
    'York County',
  ],
  'Pee Dee': [
    'Chesterfield County',
    'Clarendon County',
    'Darlington County',
    'Dillon County',
    'Florence County',
    'Georgetown County',
    'Horry County',
    'Lee County',
    'Marion County',
    'Marlboro County',
    'Sumter County',
    'Williamsburg County',
  ],
  Lowcountry: [
    'Allendale County',
    'Bamberg County',
    'Beaufort County',
    'Berkeley County',
    'Calhoun County',
    'Charleston County',
    'Colleton County',
    'Dorchester County',
    'Hampton County',
    'Jasper County',
    'Orangeburg County',
  ],
};

export const JURISDICTION_ALIASES: Record<string, string> = {
  columbia: 'City of Columbia',
  greenville: 'City of Greenville',
};

export interface PortalEntry {
  name: string;
  url: string;
}

export const REGIONAL_PORTALS: Record<ScRegionName, readonly PortalEntry[]> = {
  Upstate: [
    {
      name: 'City of Greenville — Official Meetings & Agendas',
      url: 'https://www.greenvillesc.gov/1647/City-Meetings-Listing',
    },
    {
      name: 'Greenville County — Govinity Agenda Portal',
      url: 'https://public.govinity.com/portal/greenvillecounty',
    },
    {
      name: 'Spartanburg County — Council & Agenda Center',
      url: 'https://www.spartanburgcounty.org/',
    },
    {
      name: 'Anderson County — County Council Agendas',
      url: 'https://www.andersoncountysc.org/county-council',
    },
  ],
  Midlands: [
    {
      name: 'City of Columbia — CivicClerk Agenda Portal',
      url: 'https://columbiasc.portal.civicclerk.com/',
    },
    {
      name: 'Richland County — Minutes & Agendas Portal',
      url: 'https://www.richlandcountysc.gov/Government/Elected-Offices/County-Council/Minutes-and-Agendas',
    },
    {
      name: 'Lexington County — Granicus Meeting Portal',
      url: 'https://lex-co.granicus.com/ViewPublisher.php?view_id=1',
    },
    {
      name: 'York County — Agendas & Minutes Portal',
      url: 'https://www.yorkcountysc.gov/',
    },
  ],
  'Pee Dee': [
    {
      name: 'Horry County — Granicus Council Agendas',
      url: 'https://horrycounty.granicus.com/ViewPublisher.php?view_id=7',
    },
    {
      name: 'Florence County — Council Meetings & Agendas',
      url: 'https://www.florencecountysc.gov/',
    },
  ],
  Lowcountry: [
    {
      name: 'Charleston County — Council Agendas & Public Input',
      url: 'https://www.charlestoncounty.gov/departments/county-council/',
    },
    {
      name: 'Beaufort County — Agendas & Minutes Portal',
      url: 'https://www.beaufortcountysc.gov/',
    },
  ],
};

export const TIER2_PORTALS = {
  scPublicNotices: 'https://www.scpublicnotices.com/',
  scacClerksDirectory: 'https://www.sccounties.org/clerks-to-county-council',
} as const;
