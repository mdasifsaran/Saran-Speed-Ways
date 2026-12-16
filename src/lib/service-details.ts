export const serviceGroups = [
  {
    id: "road-freight",
    title: "Road freight, built around your load.",
    description:
      "From shared capacity to dedicated vehicles, choose how your cargo travels.",
    slugs: [
      "full-truck-load",
      "part-truck-load",
      "domestic-transportation",
      "interstate-transportation",
      "bulk-cargo",
      "dedicated-vehicles",
    ],
  },
  {
    id: "pickup-delivery",
    title: "The first mile. The last mile. Connected.",
    description:
      "Practical options for parcels, local distribution and time-sensitive deliveries.",
    slugs: [
      "courier-parcel",
      "local-transportation",
      "express-delivery",
      "door-to-door",
    ],
  },
  {
    id: "business-logistics",
    title: "Keep your wider operation moving.",
    description:
      "Coordinate storage, trade consignments and the movement of industrial supplies.",
    slugs: [
      "warehousing",
      "commercial-goods",
      "industrial-logistics",
      "supply-chain",
    ],
  },
];
type ServiceDetail = {
  eyebrow: string;
  overview: string;
  suitable: string;
  preparation: string[];
  includes: string[];
  image: string;
};
const truck = "/media/capacity/fleet.png",
  parcels = "/media/services/parcels.png",
  warehouse = "/media/capacity/industries.png";
export const serviceDetails: Record<string, ServiceDetail> = {
  "full-truck-load": {
    eyebrow: "Dedicated space. A clear route.",
    overview:
      "Full Truck Load gives your consignment dedicated vehicle capacity for the agreed movement. It is a practical option when your load needs substantial space, a direct route or a vehicle planned around one shipment. We review cargo size, total weight and access at both ends before confirming the arrangement.",
    suitable:
      "Large consignments, stock transfers, production supplies and businesses that need dedicated capacity between pickup and destination.",
    preparation: [
      "Total load weight and package dimensions",
      "Vehicle access and loading arrangements at both ends",
      "Pickup readiness and receiver availability",
    ],
    includes: [
      "Dedicated capacity reviewed for your consignment",
      "Pickup and delivery instructions recorded together",
      "A transport quotation based on the agreed route and load",
    ],
    image: truck,
  },
  "part-truck-load": {
    eyebrow: "The capacity you need.",
    overview:
      "Part Truck Load suits consignments that do not require a whole vehicle. Your goods use shared transport capacity, with the movement and handling arrangements reviewed for the route. Share your packaging and load details so the team can assess compatibility and the expected movement plan.",
    suitable:
      "Smaller business consignments, regular replenishment and packaged goods where shared capacity fits the delivery requirements.",
    preparation: [
      "Package count, weight and dimensions",
      "Stackability and packaging condition",
      "Preferred pickup and receiving dates",
    ],
    includes: [
      "Shared-capacity options assessed for your load",
      "Handling and packaging requirements reviewed",
      "Shipment events available through your customer account",
    ],
    image: parcels,
  },
  "courier-parcel": {
    eyebrow: "Small shipments. Important journeys.",
    overview:
      "Courier and parcel coordination helps businesses move documents and packaged goods without arranging a full freight vehicle. We review the origin, destination, package measurements and contents to identify a suitable service. Packaging and acceptance requirements are confirmed before the parcel is handed over.",
    suitable:
      "Business documents, samples, packaged products and smaller commercial deliveries.",
    preparation: [
      "Accurate sender and receiver details",
      "Package measurements, weight and contents",
      "Any time-sensitive receiving requirement",
    ],
    includes: [
      "Parcel details recorded with your request",
      "Service suitability checked for the destination",
      "Recorded shipment updates after confirmation",
    ],
    image: parcels,
  },
  "local-transportation": {
    eyebrow: "Your city. A connected delivery plan.",
    overview:
      "Local transportation connects warehouses, businesses and receiving locations within a city or nearby service area. The team reviews your stops, vehicle access and loading requirements to plan the movement. Single deliveries and recurring distribution needs can both be discussed through an enquiry.",
    suitable:
      "Store replenishment, local stock transfers, supplier pickups and commercial distribution.",
    preparation: [
      "Pickup and delivery addresses with contact names",
      "Number of stops and delivery quantities",
      "Access restrictions and receiving windows",
    ],
    includes: [
      "Local route and capacity review",
      "Stop-specific delivery instructions",
      "Coordination around the agreed pickup plan",
    ],
    image: truck,
  },
  "domestic-transportation": {
    eyebrow: "Connecting business across India.",
    overview:
      "Domestic transportation brings road freight requirements into a coordinated plan between serviceable locations in India. Rather than choosing capacity in isolation, we review the cargo, route and preferred dates together. Coverage, movement arrangements and estimated schedules are confirmed with your quotation.",
    suitable:
      "Business-to-business freight, regional distribution and stock movement between cities.",
    preparation: [
      "Origin and destination PIN codes",
      "Goods description and shipment measurements",
      "Required documents and preferred dates",
    ],
    includes: [
      "Serviceability review for the requested route",
      "Capacity and schedule discussion before confirmation",
      "One recorded request for your transport requirements",
    ],
    image: truck,
  },
  "interstate-transportation": {
    eyebrow: "Across state lines. One coordinated plan.",
    overview:
      "Interstate transport supports consignments moving between states. Alongside cargo and vehicle requirements, the team reviews the movement details and asks you to keep the shipment documents ready. The quotation sets out the service arrangement for the requested origin and destination.",
    suitable:
      "Interstate stock transfers, supplier deliveries and commercial consignments between business locations.",
    preparation: [
      "Complete origin and destination details",
      "Goods, weight and package information",
      "Applicable shipment documents for the consignment",
    ],
    includes: [
      "Interstate route and capacity assessment",
      "Document requirements discussed before movement",
      "Pickup and receiver coordination",
    ],
    image: truck,
  },
  "bulk-cargo": {
    eyebrow: "More volume. Thoughtful planning.",
    overview:
      "Bulk cargo needs a transport plan that accounts for volume, weight distribution and the way goods are loaded and unloaded. Share the material type and handling method before selecting capacity. Our team reviews whether the proposed cargo and access arrangements can be supported for the route.",
    suitable:
      "High-volume commercial goods and larger loads requiring capacity and handling review.",
    preparation: [
      "Material description and total load weight",
      "Loading and unloading equipment requirements",
      "Packaging, containment and site access details",
    ],
    includes: [
      "Load and vehicle suitability review",
      "Handling requirements captured before confirmation",
      "Route and capacity planning around the cargo",
    ],
    image: truck,
  },
  "dedicated-vehicles": {
    eyebrow: "Capacity that fits your routine.",
    overview:
      "Dedicated vehicles can help businesses plan recurring transport requirements around an agreed operating need. Discuss the type of goods, routes, frequency and working pattern so the team can review a suitable arrangement. Availability, scope and charges are confirmed before the service begins.",
    suitable:
      "Recurring distribution, regular supplier collections and businesses with predictable vehicle requirements.",
    preparation: [
      "Expected routes, frequency and operating hours",
      "Vehicle capacity and goods requirements",
      "Loading responsibility and delivery stop details",
    ],
    includes: [
      "Recurring capacity requirements reviewed",
      "Operating scope agreed before confirmation",
      "A point of coordination for the planned movement",
    ],
    image: truck,
  },
  warehousing: {
    eyebrow: "Storage connected to the next movement.",
    overview:
      "Warehousing coordination connects receiving, storage and dispatch with your wider transport plan. Tell us what needs to be stored, how it is packaged and when it will move again. Space, handling arrangements and any specific storage conditions must be reviewed and confirmed for your requirement.",
    suitable:
      "Business inventory awaiting dispatch, staged distribution and goods requiring storage between transport movements.",
    preparation: [
      "Product type, quantity and packaging",
      "Expected storage duration and dispatch frequency",
      "Any specific storage or handling conditions",
    ],
    includes: [
      "Storage and handling requirement assessment",
      "Receiving and dispatch coordination",
      "Transport connections discussed with your storage plan",
    ],
    image: warehouse,
  },
  "commercial-goods": {
    eyebrow: "Supporting everyday commerce.",
    overview:
      "Commercial goods transportation helps businesses move the products that keep trade and distribution working. We review your consignment as a complete requirement, from packaging and vehicle access to destination contacts. The service option is confirmed around the goods and the route.",
    suitable:
      "Trade consignments, packaged merchandise, retail supplies and distributor stock movement.",
    preparation: [
      "Product description and package count",
      "Invoice and shipment information",
      "Delivery contact and unloading instructions",
    ],
    includes: [
      "Transport options reviewed for the goods",
      "Pickup and delivery requirements captured",
      "Available documents kept with the shipment record",
    ],
    image: parcels,
  },
  "industrial-logistics": {
    eyebrow: "Practical planning for industrial movement.",
    overview:
      "Industrial logistics coordinates the transport needs of components, equipment and production supplies. Dimensions, weight and site access can materially affect the transport plan, so these details are reviewed early. Special handling or equipment requirements are assessed before a booking is confirmed.",
    suitable:
      "Industrial components, production supplies and equipment consignments subject to capacity and handling review.",
    preparation: [
      "Dimensions, weight and centre-of-load information where relevant",
      "Site access and loading equipment details",
      "Handling instructions and delivery coordination contacts",
    ],
    includes: [
      "Equipment and component movement assessment",
      "Site and handling instructions recorded",
      "Vehicle suitability and route review",
    ],
    image: warehouse,
  },
  "express-delivery": {
    eyebrow: "When timing shapes the journey.",
    overview:
      "Express delivery begins with the date and time your shipment needs to reach its destination. The team checks route options, readiness and available capacity before proposing a service. An express enquiry does not automatically guarantee a delivery time; the schedule is agreed as part of confirmation.",
    suitable:
      "Time-sensitive business consignments, urgent replenishment and deliveries requiring a specifically reviewed schedule.",
    preparation: [
      "Required delivery date and receiving window",
      "Earliest cargo-ready time",
      "Package details and delivery contact availability",
    ],
    includes: [
      "Time-sensitive route and capacity review",
      "Schedule discussion before booking confirmation",
      "Coordination of agreed pickup and delivery requirements",
    ],
    image: parcels,
  },
  "door-to-door": {
    eyebrow: "From your location to theirs.",
    overview:
      "Door-to-door coordination brings pickup and delivery requirements into a single movement plan. Share both addresses and the practical details at each location, including access and loading support. The team confirms the service scope so you know what is included before the shipment begins.",
    suitable:
      "Businesses looking for coordinated collection and delivery between specified locations.",
    preparation: [
      "Complete collection and delivery addresses",
      "Access restrictions at both locations",
      "Loading, unloading and contact arrangements",
    ],
    includes: [
      "Pickup and destination coordination",
      "Service scope reviewed before confirmation",
      "One shipment record connecting the journey",
    ],
    image: truck,
  },
  "supply-chain": {
    eyebrow: "Connect the individual movements.",
    overview:
      "Supply chain coordination looks at how freight, storage and distribution fit together for your business. Start with your locations, goods flow and delivery needs so the team can understand the wider operating pattern. The proposed scope is developed around the services and capacity that can be confirmed.",
    suitable:
      "Businesses coordinating repeated freight movements, storage requirements and distribution across several locations.",
    preparation: [
      "Origin, storage and distribution locations",
      "Expected shipment volumes and frequency",
      "Current operating constraints and service priorities",
    ],
    includes: [
      "Review of freight, storage and delivery requirements",
      "A connected scope for the agreed services",
      "Recurring movement and coordination needs discussed",
    ],
    image: warehouse,
  },
};
