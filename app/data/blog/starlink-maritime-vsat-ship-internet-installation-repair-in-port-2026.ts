import type { BlogPost } from '../blog-posts';

export const starlinkVsatShipInternet2026: BlogPost = {
  slug: 'starlink-maritime-vsat-ship-internet-installation-repair-in-port-2026',
  title:
    'Starlink on Ships in 2026: How to Install, Repair and Secure Maritime Internet During a Port Call (Starlink vs VSAT vs OneWeb)',
  seoTitle: 'Starlink on Ships 2026: Install, Repair & VSAT in Port',
  excerpt:
    'A practical 2026 guide to ship internet: how Starlink Maritime compares with GEO VSAT and OneWeb, what a port-call installation really involves, how to fix a dead terminal at anchorage, what cyber rules (IACS E26/E27, ISM) mean for crew Wi-Fi, and how to find a connectivity engineer in any port.',
  metaDescription:
    'Starlink installation on ships, maritime VSAT repair in port, LEO vs GEO, crew internet, IACS E26/E27 cyber rules and a ready-to-send request template. Find VSAT and Starlink engineers by port.',
  keywords: [
    'starlink on ships',
    'starlink maritime installation',
    'starlink installation on ship in port',
    'maritime vsat repair',
    'vsat technician near port',
    'ship internet 2026',
    'crew internet on ships',
    'starlink vs vsat for ships',
    'oneweb maritime',
    'leo vs geo satellite ship',
    'ship it support in port',
    'maritime cyber security iacs e26 e27',
    'ism cyber risk management ship',
    'starlink not working on ship',
    'ship network segregation crew wifi',
    'onboard it engineer',
    'starlink flat high performance ship mount',
    'starlink gmdss',
    'vsat starlink service provider directory',
    'find maritime connectivity engineer by port',
  ],
  tags: ['Starlink', 'VSAT', 'ship internet', 'cyber security', 'onboard IT', 'operators', 'providers'],
  category: 'maritime-fundamentals',
  featuredPort: 'Worldwide',
  author: 'PortServiceFinder',
  publishedDate: '2026-12-01',
  updatedDate: '2026-12-01',
  readingTime: 14,
  content: `
Ask any crew what matters most after pay and leave, and the answer is the same: internet. Ask any superintendent what eats their port-call time, and a dead terminal or a half-finished antenna job is near the top.

In a few years ship connectivity went from one expensive GEO VSAT link to a mix of **Starlink Maritime, Eutelsat OneWeb and classic VSAT**, often on the same vessel. That changed what gets done in port. Installations, swaps, cable runs, firewall work and cyber checks are now regular port-call jobs, and a lot of them are booked at short notice.

This guide is for both sides:

- **Operators, superintendents and IT managers** who need a Starlink or VSAT engineer on board at the next port.
- **Connectivity integrators, radio and electronics workshops and maritime IT companies** who want those jobs.

It sits inside our wider guide to the [six port services every vessel books](/blog/ship-spares-logistics-launch-boat-towage-draft-survey-starlink-ship-doctor-2026), where VSAT, Starlink and IT became their own category on PortServiceFinder.

## Starlink vs GEO VSAT vs OneWeb: what is the difference on a ship?

| | Starlink Maritime | GEO VSAT (Ku / Ka band) | Eutelsat OneWeb |
|---|---|---|---|
| Orbit | Low Earth orbit, roughly 550 km | Geostationary, about 35,786 km | Low Earth orbit, roughly 1,200 km |
| Latency | Low (feels like shore broadband) | High (video calls lag) | Low |
| Antenna | Flat panel, no moving dish | Stabilised dome with moving parts | Flat panel or tracking antenna |
| Typical buyer | Owners adding crew and business bandwidth fast | Fleets with long contracts, managed services | Owners buying through a distribution partner |
| Common port-call job | New install, kit swap, cable and router work | Dome service, BUC/LNB swap, re-pointing, commissioning | Install and commissioning by a partner |

Many fleets now run **hybrid**: LEO for speed, GEO VSAT or L-band as a backup and for managed services. The router decides which link carries which traffic. That makes the onboard network, not just the antenna, the real job.

### What Starlink does not replace

Starlink is **not part of GMDSS**. Distress and safety communication still relies on the recognised GMDSS equipment (Inmarsat and Iridium for satellite, plus MF/HF/VHF and the rest of the radio installation). Removing or neglecting L-band terminals because "we have Starlink now" can become a finding at survey or port state control. Keep the [GMDSS radio survey](/blog/ecdis-service-gmdss-radio-survey-singapore-2026-operator-buyer-guide) and the internet job separate in your planning.

## The port-call jobs connectivity engineers actually do

1. **New Starlink installation.** Mount, cable run, power supply, router and firewall set-up, activation and speed test.
2. **Kit replacement.** A failed panel, router or power supply swapped from spares.
3. **VSAT dome service.** Belts, motors, BUC, LNB, modem, ACU, re-pointing and commissioning with the network operator.
4. **Hybrid router and SD-WAN set-up.** Link priority, failover, crew vs business traffic.
5. **Crew Wi-Fi.** Access points in accommodation, user vouchers or accounts, bandwidth limits.
6. **Network segregation and cyber work.** Separating crew internet from bridge and engine-room systems, firewall rules, remote-access control.
7. **Fault finding.** "No connection" can be the antenna, the cable, the power, the router, the account or a blocked view of the sky.
8. **Onboard IT support.** Laptops, printers, email clients, backups, the ship's office network.

## Planning a Starlink installation during a port call

A clean install is mostly planning. The engineer's time on board is short; the decisions should be made before arrival.

### 1. Choose the mount position

- A clear view of the sky, as far as practical, with no masts, funnel or cranes blocking it.
- Away from the radar beam and away from funnel heat and exhaust.
- Reachable for future service without a crane or a man basket if possible.
- Two panels on larger ships to avoid blockage, if your plan and budget support it.

Send **photos of the monkey island, the mast area and the proposed spot** with the request. It saves a site visit.

### 2. Plan the cable route and power

- Cable length from mount to the router location (bridge, radio room or IT cabinet).
- Penetrations through decks and bulkheads: existing glands or new ones? New penetrations may need yard support and, on some ships, a check against fire-division requirements.
- Power from a suitable circuit, ideally on UPS.

### 3. Decide the network design before the engineer arrives

- Which systems get internet? Crew, business email, ECDIS updates, planned maintenance system, remote monitoring?
- What must **never** be reachable from the crew network? Bridge and engine-room OT systems.
- Will Starlink be primary with VSAT as backup, or the other way round?

### 4. Check paperwork and local rules

- **Flag and class.** Ask whether any document needs updating for new radio or electronic equipment. Requirements vary.
- **Coastal state rules.** Some countries restrict or do not license LEO satellite terminals in their waters. Check before relying on Starlink on a given trade.
- **Work permits.** Work at height on the monkey island, hot work for brackets, and electrical isolation all need the ship's permit-to-work.

### 5. Book access

The [ship's agent](/blog/what-does-a-ship-agent-do-complete-guide-2026) arranges the gate pass or launch for the engineer. At anchorage add a [launch boat](/ports/singapore/launch-boat) for the engineer and the kit. If the hardware is coming from abroad, plan it like any other [ship spares in transit](/blog/ship-spares-in-transit-delivery-to-vessel-customs-guide-2026) shipment: delivery address on board, customs status, and the agent's details on the airway bill.

## Fixing a dead terminal in port: a quick checklist before you call

Ask the ship to do these checks and record the answers. Engineers can often diagnose remotely from them and bring the right parts.

1. **Is the panel powered?** Check the breaker, the power supply and any status light.
2. **Is the sky view blocked?** New containers, cranes alongside or a shore structure can block a flat panel in port.
3. **Router status.** Is the router up? Can laptops see the Wi-Fi? Do devices get an IP address?
4. **Account and plan.** Is the service active? Has a data limit or a geographic restriction kicked in?
5. **Cable.** Any visible damage, crushed sections or water ingress at the connectors?
6. **For VSAT:** ACU error codes, signal level, whether the dome is tracking, and any recent heavy weather.
7. **Photos and screenshots** of every error message.

If the ship has spare kit on board, say so. A swap at the berth takes far less time than fault finding.

## Cyber rules every ship-internet job now touches

Connectivity work is cyber work. Three frameworks matter for most operators:

- **ISM Code and IMO Resolution MSC.428(98).** Cyber risks must be addressed in the safety management system. Auditors increasingly ask how internet access is controlled.
- **IACS Unified Requirements E26 and E27.** Mandatory for ships contracted for construction on or after 1 July 2024. E26 covers the cyber resilience of the ship as a whole; E27 covers onboard systems and equipment. Newer ships need connectivity changes documented with this in mind.
- **Your company's own IT policy**, which often goes further than class.

What that means on the day of the job:

- Crew internet on a **separate network** from bridge and engine-room systems.
- Firewall in front of every link, with rules written down.
- **Remote access** for vendors switched off unless needed, logged when used.
- Default passwords changed on routers, access points and panels.
- A short **handover note** from the engineer: what was installed, where, IP plan, and passwords given to the master or IT manager.

Companies that offer this as a service are a fast-growing niche. Our guide on [starting a maritime cybersecurity services business](/blog/how-to-start-maritime-cybersecurity-services-business-complete-guide-2026) covers the provider side.

## What operators should send: a request template

Copy this into a [free quote request](/?v=request) on PortServiceFinder or into an email to an engineer:

**Vessel:** name, IMO, type, flag, GT
**Port and berth / anchorage:** with ETA and ETD
**Job:** new Starlink install / kit swap / VSAT dome repair / router or firewall / crew Wi-Fi / fault finding
**Current set-up:** existing terminals (make and model), router, number of access points
**Hardware:** supplied by owner (in transit or on board) or by the provider
**Mount location:** photos attached
**Cable route:** approximate length, existing penetrations yes / no
**Network needs:** crew vs business traffic, systems that must stay isolated
**Symptoms (for repairs):** error codes, what was checked, screenshots
**Access:** alongside or by launch, gate pass arranged by agent (name and contact)
**Documents:** need for a service report or handover note for class, flag or company IT

Clear requests get faster and more accurate quotes. The same principle applies across every service; see our [enquiry and PDA template](/blog/ship-agent-enquiry-email-template-pda-request-2026).

## What the price depends on

We do not publish rates, because they change by port, kit and plan. These are the factors that move a quote:

- **Labour and travel.** Engineer hours, overtime, weekends and travel to an outer anchorage.
- **Access.** Launch boat, crane or man basket, waiting time.
- **Cable run and penetrations.** Long runs and new glands take time.
- **Hardware source.** Provider-supplied kit includes the hardware margin; owner-supplied kit needs customs and logistics.
- **Network work.** Router, firewall and segregation design is skilled work and is quoted separately by many providers.
- **Remote follow-up.** Some include a period of remote support after the visit.

Ask for a split quote: hardware, labour, access, and network configuration.

## Where operators book connectivity work most

Ships schedule internet work where they already spend time: bunkering hubs, transit ports, and repair centres.

- **Singapore**: [VSAT, Starlink and IT providers in Singapore](/ports/singapore/vsat-starlink-it). Anchorage work is common, so plan the launch. See also the [Singapore anchorage services guide](/blog/singapore-anchorage-opl-services-launch-supplies-surveys-crew-diving-2026).
- **Rotterdam**: [VSAT and Starlink in Rotterdam](/ports/rotterdam/vsat-starlink-it), strong on integrators and managed services.
- **Piraeus**: [VSAT and Starlink in Piraeus](/ports/piraeus/vsat-starlink-it), close to Greek owners' technical departments.
- **Fujairah**: [VSAT and Starlink in Fujairah](/ports/fujairah/vsat-starlink-it), useful during bunker calls.
- **Busan**: [VSAT and Starlink in Busan](/ports/busan/vsat-starlink-it), with a large repair and newbuilding base.
- **Houston**: [VSAT and Starlink in Houston](/ports/houston/vsat-starlink-it) for US Gulf calls.
- **Istanbul**: [VSAT and Starlink in Istanbul](/ports/istanbul/vsat-starlink-it) for Bosphorus transits and Tuzla yard stays.
- **Las Palmas**: [VSAT and Starlink in Las Palmas](/ports/las-palmas/vsat-starlink-it), a classic stop on Atlantic routes.

## For providers: how to win more Starlink and VSAT jobs

Operators search by **port + service**, usually under time pressure. To show up and get picked:

1. **List every port you actually cover**, including where you travel to regularly. Each port gives you a separate page.
2. **Name the systems you work on.** "Starlink Maritime", "Ku-band VSAT", "OneWeb", specific antenna and router brands. Operators search for these words.
3. **Say whether you supply hardware**, or only install owner-supplied kit.
4. **Show anchorage capability.** Do you arrange your own launch? Do you work at OPL?
5. **Mention cyber work** if you do it: segregation, firewall, E26/E27 support, documentation.
6. **Give a direct phone or WhatsApp.** The first credible reply often wins an urgent job. See [how to respond fast to port requests](/blog/how-to-win-port-requests-marine-service-providers-respond-fast-2026).
7. **Add photos** of real installs (without client names if needed).

Most connectivity companies are invisible to the people who book them. A specific, port-by-port listing changes that, and it is free: [list your company on PortServiceFinder](/for-providers/signup) and choose **VSAT / Starlink & IT**. Our guide to [free places to list a maritime company online](/blog/where-to-list-maritime-company-online-free-2026) covers the rest.

## Glossary

- **LEO**: Low Earth orbit. Satellites close to the Earth; low latency.
- **GEO**: Geostationary orbit. One satellite covers a huge area; higher latency.
- **VSAT**: Very small aperture terminal; a stabilised satellite antenna system on board.
- **BUC / LNB**: Transmit and receive electronics on a VSAT antenna.
- **ACU**: Antenna control unit for a VSAT dome.
- **SD-WAN**: Software that manages several internet links and decides which traffic uses which.
- **OT**: Operational technology, such as bridge, engine and cargo control systems.
- **IACS E26 / E27**: Class rules for cyber resilience of ships and onboard systems.
- **GMDSS**: Global Maritime Distress and Safety System.

## FAQ

**Q: Can Starlink be installed on a ship while it is in port?**

A: Yes. Most installations are done during a normal port call or at anchorage if the mount position, cable route and power are planned in advance and the ship's permit-to-work covers work at height and electrical isolation.

**Q: Does Starlink replace Inmarsat or GMDSS?**

A: No. Starlink is not a GMDSS service. Ships still need their GMDSS equipment for distress and safety communications.

**Q: Is Starlink better than VSAT for ships?**

A: It depends on the trade and the contract. Starlink offers low latency and fast deployment; GEO VSAT is often part of managed-service contracts and is widely used as a backup. Many owners now run both with a router choosing the link.

**Q: Why does Starlink stop working when the ship is alongside?**

A: Common causes are cranes, containers or shore structures blocking the sky view, power or cable issues, or service restrictions in that country's waters. Check blockage first.

**Q: Do I need to tell class or flag about a new Starlink terminal?**

A: Requirements differ. Ask your flag and class whether any documentation must be updated, especially on ships built to IACS E26/E27.

**Q: How do I keep crew internet separate from bridge systems?**

A: Use separate networks with a firewall between them, keep vendor remote access off unless needed, and document the set-up. A maritime IT or cyber provider can design and test it during a port call.

**Q: How fast can an engineer attend?**

A: In large hubs, often within a day if the request is clear and access is arranged. Remote ports may need travel time. Post the request as early as possible with photos and symptoms.

**Q: Who supplies the hardware?**

A: Either the owner (shipped to the vessel via the agent) or the provider. Agree it in the quote and make sure customs status is clear for imported kit.

**Q: How do I find a Starlink or VSAT engineer in a specific port?**

A: Open the port on PortServiceFinder and choose VSAT / Starlink & IT, or post a free quote request with your vessel, port and job. Providers at that port reply to you directly.

**Q: How can my connectivity company get more port-call jobs?**

A: Create a free PortServiceFinder listing, choose VSAT / Starlink & IT, add every port you serve, name the systems you support, and give direct contact details.

## Need a connectivity engineer at your next port?

[Post a free quote request](/?v=request) with your vessel, port and job. Providers at that port reply to you directly, with no commission.

## Install or repair ship internet?

[List your company free](/for-providers/signup), choose **VSAT / Starlink & IT**, add your ports, and be found by operators when the terminal goes dark.
`,
};
