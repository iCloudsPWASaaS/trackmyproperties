import { emptyCompliance, uid, type PortfolioData, type Property } from "./portfolio";

function p(i: number): Property {
  const names = ["Oak House","Maple Flat","Riverside Apt","Park View","Station Road","High Street Flat","Meadow Cottage","Canal Side","Hilltop House","Elm Court","Cedar Lodge","Willow Rise","Birch Mews","Ash Gardens","Holly House"];
  const towns = ["Manchester","Leeds","Bristol","Birmingham","Liverpool","Sheffield","Nottingham","Glasgow","Edinburgh","Cardiff"];
  const statuses = ["Occupied","Occupied","Occupied","Vacant","Marketing"] as const;
  const epcs = ["B","C","C","D","E"];
  const rent = 750 + (i % 7) * 125;
  const value = 140000 + (i % 10) * 25000;
  const owed = Math.round(value * (0.45 + (i % 4) * 0.1));
  const bought = 90000 + (i % 10) * 15000;
  const year = 2024 + (i % 3);
  const month = String((i % 12) + 1).padStart(2,"0");
  const day = String((i % 27) + 1).padStart(2,"0");
  const future = (offsetDays: number) => { const d = new Date(); d.setDate(d.getDate()+offsetDays); return d.toISOString().slice(0,10); };
  const offsets = [120, 25, -5, 200, 10, 300, 60, 14, -20, 90, 45, 5, 180, 8, 240];
  return {
    id: uid() + i,
    name: `${names[i % names.length]} ${i + 1}`,
    address: `${10 + i} ${names[(i+2) % names.length]} Road, ${towns[i % towns.length]}`,
    postcode: `M${(i%20)+1} ${(i%9)+1}AB`,
    bedrooms: 1 + (i % 4),
    floorArea: 45 + (i % 6) * 15,
    epc: epcs[i % epcs.length],
    photoUrl: "",
    status: statuses[i % statuses.length],
    tenant: i % 5 === 3 ? "" : `Tenant ${i + 1}`,
    tenantContact: i % 5 === 3 ? "" : `tenant${i+1}@example.com`,
    tenancyStart: `${2022 + (i%4)}-${month}-01`,
    monthlyRent: rent,
    pricePaid: bought,
    dateBought: `${2018 + (i%7)}-0${(i%6)+1}-15`,
    currentValue: value,
    runningCosts: 120 + (i % 5) * 40,
    mortgages: [{
      id: uid()+"m"+i, lender: ["NatWest","Barclays","HSBC","Santander"][i%4],
      balance: owed, monthlyPayment: Math.round(owed * 0.0045), rate: 3.9 + (i%5)*0.5,
      dealEnd: `${year}-${month}-${day}`, notes: ""
    }],
    totalOwed: owed,
    totalMonthlyPayment: Math.round(owed * 0.0045),
    mortgageNotes: "",
    compliance: {
      ...emptyCompliance(),
      insuranceExpiry: future(offsets[i % offsets.length]),
      gasExpiry: future(offsets[(i+3) % offsets.length]),
      electricalExpiry: future(offsets[(i+6) % offsets.length]),
      legionellaExpiry: future(offsets[(i+1) % offsets.length]),
      smokeAlarmsExpiry: future(offsets[(i+8) % offsets.length]),
      landlordRegExpiry: future(offsets[(i+5) % offsets.length]),
      gasCounted: i % 4 !== 0,
      landlordRegCounted: i % 3 !== 0,
    },
    notes: ""
  };
}

export function demoPortfolio(count: number): PortfolioData {
  const n = count === 100 ? 100 : count === 10 ? 10 : 1;
  const properties = Array.from({length:n}, (_,i)=>p(i));
  const repairs = properties.slice(0, Math.min(n, 8)).map((prop, i) => ({
    id: uid()+"r"+i,
    propertyId: prop.id,
    issue: ["Boiler service","Leaking tap","Replace smoke alarm","Paint hallway","Broken fence","EICR remedial works","Damp investigation","Window lock"][i%8],
    category: ["Boiler","Plumbing","Electrical","Decoration","Other","Electrical","Damp","Other"][i%8],
    status: ["Completed","In progress","Booked","Quoted","Reported","Completed","In progress","Reported"][i%8],
    priority: ["Normal","Urgent","Normal","Low","Normal","Urgent","Normal","Low"][i%8],
    cost: [120, 85, 45, 420, 260, 350, 180, 90][i%8],
    treatment: (i % 3 === 0 ? "Capitalised improvement" : "P&L expense") as "P&L expense"|"Capitalised improvement",
    reportedDate: new Date(Date.now() - (i+1)*86400000*14).toISOString().slice(0,10),
    completedDate: i % 2 === 0 ? new Date(Date.now() - i*86400000*5).toISOString().slice(0,10) : "",
    paid: i % 2 === 0,
    contractor: ["ABC Heating","Local Plumbing","SafeSpark","DecoPro"][i%4],
    invoiceRef: `INV-${1000+i}`,
    notes: ""
  }));
  return { properties, repairs, documents: [] };
}
