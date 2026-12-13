import {
  type DB,
  type Profile,
  type Project,
  type Request,
  member,
  projectBy,
  split,
  unique,
  loginRoles,
  type Account,
  imageNames,
} from "./data";
import { domains as D, templates } from "./engineering";
const departments = [
  [
    "Mechanical Engineering",
    "Lahore",
    "uet",
    "machine design and production tooling",
    "0,6,7,8",
    "CAD modeling, SolidWorks, FEA, Metrology, ANSYS, CNC machining",
    "CAD/CAM studio|CAD workstation cluster with SolidWorks and ANSYS for fixture and fatigue studies",
    "Manufacturing workshop|CMM inspection, CNC milling and surface finish measurement",
    "Sara Ahmed,Faraz Ali,Maham Zia",
    "Adjustable pump inspection jig,Automatic bobbin feeder,Lightweight clamp redesign",
  ],
  [
    "Mechatronics & Control Engineering",
    "Lahore",
    "uet",
    "robotic handling and industrial controls",
    "1,4,5,11",
    "PLC, Sensors, HMI, ROS, Kinematics, Python, OpenCV, Image processing",
    "Robotics lab|Robot arm, interchangeable grippers and a vision camera for part handling",
    "Industrial automation lab|PLC bench with pneumatics and conveyor controls",
    "Zara Khalid,Omar Raza,Fiza Tariq",
    "Conveyor encoder retrofit,Vision guided fruit sorting,Pneumatic fixture demonstrator",
  ],
  [
    "Electrical Engineering",
    "Lahore",
    "uet",
    "embedded drive electronics and board diagnostics",
    "2,3,5,6",
    "KiCad, PCB layout, Soldering, C++, STM32, Sensors, Power electronics",
    "Electronics lab|Oscilloscope, signal generators and surface mount rework station",
    "Embedded systems lab|STM32 kits and motor feedback development boards",
    "Hira Aslam,Imran Baig,Nida Javed",
    "Brushless motor driver,Low noise encoder board,Three phase current logger",
  ],
  [
    "Mechanical Engineering",
    "Islamabad",
    "nust",
    "thermal systems and structural simulation",
    "0,8,9,12",
    "ANSYS, FEA, CFD, SolidWorks, CAD modeling, Thermal analysis",
    "Simulation suite|CAD workstation and CFD solvers for flow and stress modeling",
    "Thermal sciences lab|Flow loop and heat exchanger instrumentation",
    "Rabia Dar,Asif Afridi,Maryam Shah",
    "Cooling duct optimization,Solar dryer redesign,Low mass bearing support",
  ],
  [
    "Electrical Engineering",
    "Islamabad",
    "nust",
    "connected power systems and telemetry",
    "2,10,12",
    "Power electronics, IoT, Sensors, C++, STM32, Python, MQTT",
    "Energy systems lab|Power analyzer and configurable loads for metering trials",
    "Telemetry lab|Oscilloscope, sensor nodes and wireless gateways",
    "Anum Haider,Saad Mir,Kinza Aziz",
    "Microgrid load logger,Irrigation telemetry gateway,Warehouse temperature nodes",
  ],
  [
    "Industrial & Manufacturing Engineering",
    "Karachi",
    "ned",
    "process improvement and in-line inspection",
    "7,1,11,6",
    "Metrology, CNC machining, PLC, Python, OpenCV, Image processing, CAD modeling",
    "Quality lab|Vision camera, CMM and calibration blocks for surface inspection",
    "Production cell|PLC bench, lathe and configurable assembly stations",
    "Sana Masood,Danish Karim,Laiba Iqbal",
    "Casting inspection cell,Assembly flow balancing,Reconfigurable mold carrier",
  ],
];
const industries = [
  [
    "Ravi Motion Works",
    "Industrial equipment",
    "Lahore",
    "gearboxes and drives for textile mills",
    "Hassan Malik",
    "0,6,2",
    0,
  ],
  [
    "Indus Drive Systems",
    "Electronics manufacturing",
    "Karachi",
    "compact motor control boards and embedded drives",
    "Mina Shah",
    "3,2",
    2,
  ],
  [
    "Chenab Packtech",
    "Food processing & packaging",
    "Faisalabad",
    "cartoning machines and filling lines for dairies",
    "Zahid Khan",
    "1,4,5",
    3,
  ],
  [
    "Sutlej Loomcraft",
    "Textile manufacturing",
    "Multan",
    "woven cotton fabrics and finishing services",
    "Faisal Tariq",
    "11,1",
    4,
  ],
  [
    "Mehr Axle Industries",
    "Automotive components",
    "Lahore",
    "suspension mounts and sheet metal brackets",
    "Irum Ahmed",
    "0,8",
    0,
  ],
  [
    "Bari Fieldworks",
    "Agricultural machinery",
    "Gujranwala",
    "irrigation valves and small farm pumps",
    "Noor Hassan",
    "10,5",
    5,
  ],
  [
    "Kohsar Watt Labs",
    "Energy systems",
    "Islamabad",
    "solar arrays and plant energy metering",
    "Asad Abbas",
    "12,10",
    5,
  ],
  [
    "Delta Gauge Works",
    "Precision machining",
    "Karachi",
    "turned shafts and precision pump housings",
    "Zain Mir",
    "7,11",
    0,
  ],
  [
    "Horizon Cell Automation",
    "Industrial automation",
    "Rawalpindi",
    "sorting cells and programmable transfer lines",
    "Sadia Arif",
    "1,4",
    3,
  ],
] as const;
const studentNames = split(
  "Areeba Khan,Umar Saeed,Ayesha Mir,Hamza Noor,Adeel Sheikh,Ali Hamid,Minahil Noor,Zain Yusuf,Amna Shah,Waqas Khan,Hadi Awan,Junaid Rauf,Aiman Akbar,Yasir Iqbal,Amina Shahid,Ahmed Saif,Sajid Mehmood,Talha Jamil,Ifrah Ali,Haroon Hassan,Mariam Sheikh,Hasan Awan,Usman Majeed,Kashif Siddiq,Faiza Anwar,Haider Khan,Aiza Saleem,Bilal Dar,Sameer Shah,Arham Mir,Zoya Zafar,Taha Amin,Hania Aziz,Shayan Iqbal,Yahya Nasir,Ali Hassan",
);
type Row = [
  string,
  number,
  string,
  string,
  string,
  number,
  Project["status"],
  string?,
  number?,
];
const briefs: Row[] = [
  [
    "drive",
    0,
    "Reverse engineering a planetary gearbox",
    "A textile winder uses an imported gearbox with a worn housing. Local suppliers lack drawings for the shaft and bearing seats.",
    "Measure the housing and reconstruct the assembly without changing the mounting pattern.",
    2,
    "Open",
    "gearbox",
  ],
  [
    "motor",
    1,
    "Reverse engineering a motor controller PCB",
    "An imported packaging drive is no longer supported. Its replacement board must fit the existing cabinet.",
    "Trace the sensor interfaces and compare a substitute board against bench readings.",
    1,
    "Open",
    "pcb",
  ],
  [
    "robot",
    2,
    "Robotic sorting for a packaging line",
    "Cartons of three sizes arrive at one station. Manual separation slows the dispatch line.",
    "Simulate reach and compare two gripper designs on empty cartons.",
    6,
    "Open",
    "arm",
  ],
  [
    "bearing",
    0,
    "Predictive maintenance for industrial motors",
    "Unplanned bearing changes stop production. Maintenance staff need earlier warning of unusual vibration.",
    "Record vibration on a motor rig and distinguish normal operation from known wear.",
    4,
    "Open",
  ],
  [
    "bottle",
    2,
    "Automated bottle counting and packaging",
    "Reflective bottles cause missed counts at the filler. Operators recount trays by hand.",
    "Compare sensing positions and verify counts at different belt speeds.",
    0,
    "Under Discussion",
  ],
  [
    "fabric",
    3,
    "Machine vision for textile defects",
    "Faint streaks in cotton rolls escape manual checks under shifting daylight.",
    "Test controlled lighting and quantify false positives on labeled fabric samples.",
    5,
    "Open",
  ],
  [
    "mount",
    4,
    "Lower mass mounting bracket",
    "A stamped engine mount uses excess material near its flange. The bolt pattern is fixed.",
    "Compare two rib geometries against the supplied load cases.",
    3,
    "Completed",
    "",
    0,
  ],
  [
    "irrigation",
    5,
    "Quick-service irrigation valve",
    "Farm crews dismantle a full pipe joint to replace a worn seal.",
    "Model a removable valve cartridge and check the fit on a test section.",
    3,
    "Awarded",
    "",
    0,
  ],
  [
    "energy",
    6,
    "Machine-level energy monitoring",
    "Plant meters hide idle consumption from individual presses.",
    "Measure idle and loaded operation across a representative shift.",
    7,
    "Under Discussion",
  ],
  [
    "sort",
    8,
    "Pneumatic sorting for mixed parts",
    "Mixed polymer inserts leave the molding cell in one chute. Dust obscures color markings.",
    "Validate a sensor and pneumatic diverter on a bench conveyor.",
    0,
    "Ongoing",
    "",
    1,
  ],
  [
    "fixture",
    0,
    "Quick-change fixture for a CNC mill",
    "Changing pump housing batches requires repeated alignment and manual shimming.",
    "Design a modular fixture and measure repeatability against the existing tooling.",
    3,
    "Ongoing",
    "",
    0,
  ],
  [
    "cold",
    1,
    "IoT cold storage monitor",
    "Temperature excursions go unnoticed during network outages at a fruit store.",
    "Buffer readings locally and validate recovery after disconnection.",
    4,
    "Closed",
  ],
  [
    "inspection",
    7,
    "Vision inspection of machined shafts",
    "End-face burrs are difficult to spot at the end of a turning cycle.",
    "Compare edge detection under ring lighting with gauge inspection.",
    5,
    "Completed",
    "",
    5,
  ],
  [
    "solar",
    6,
    "Low-water solar panel cleaner",
    "Dust accumulation reduces output where wash water is limited.",
    "Evaluate brush geometry and estimate loads on the frame.",
    8,
    "Open",
  ],
  [
    "controller",
    0,
    "Embedded controller for a winding machine",
    "Operators adjust winding tension by hand as spool diameter changes.",
    "Test encoder feedback on a small winding rig.",
    4,
    "Draft",
  ],
];
export function initialScope(p: Project, approach = "") {
  return {
    approach,
    outputs: p.deliverables,
    timeline: p.duration + " months",
    resources: p.budget ? "PKR " + p.budget : "To discuss",
    supervisor: "",
    notes: "",
  };
}
function base(
  id: string,
  kind: Profile["kind"],
  name: string,
  city: string,
  cover: number,
): Profile {
  return {
    id,
    kind,
    name,
    city,
    cover,
    photo: -1,
    department: "",
    university: "",
    skills: [],
    domains: [],
    about: "",
    fields: {},
    labs: [],
    featured: [],
  };
}
export function seed(): DB {
  const d: DB = {
    version: 2,
    revision: 0,
    session: "",
    universities: [
      { id: "uet", name: "UET Lahore" },
      { id: "nust", name: "NUST" },
      { id: "ned", name: "NED University" },
    ],
    profiles: [],
    projects: [],
    requests: [],
    interests: [],
    assignments: [],
    experiences: [],
    notifications: [],
    patents: [],
    saved: [],
    inquiries: [],
    accounts: [],
    taxonomy: [],
  };
  departments.forEach(
    (
      [name, city, university, focus, ds, ss, lab1, lab2, people, history],
      i,
    ) => {
      const did = "d" + i,
        skills = split(ss),
        domains = split(ds).map((n) => D[+n]);
      const labs = [lab1, lab2].map((lab, j) => ({
        id: did + "lab" + j,
        name: lab.split("|")[0],
        description: lab.split("|")[1],
      }));
      d.profiles.push({
        ...base(did, "departments", name, city, [1, 3, 2, 0, 5, 4][i]),
        university,
        skills,
        domains,
        labs,
        featured: [0, 1, 2].map((j) => "s" + (6 * i + j)),
        about:
          "Our department connects final year teams with local manufacturers working on " +
          focus +
          ". Students have access to supervised lab sessions, industry samples and design reviews.",
        fields: {
          programs: "BSc and MSc in " + name,
          research:
            "Applied research in " + focus + ". " + labs[0].description + ".",
          teams: String([3, 2, 2, 1, 4, 2][i]),
          cycle: "2026–27",
          start: "February 2027",
          duration: String([9, 6, 6, 9, 12, 6][i]),
          contact: "projects" + i + "@" + university + ".example.org",
          website:
            "https://" +
            ["uet.edu.pk", "nust.edu.pk", "neduet.edu.pk"][
              ["uet", "nust", "ned"].indexOf(university)
            ],
        },
      });
      split(people).forEach((n, j) => {
        const f = "f" + (3 * i + j),
          special = skills.slice(j * 2, j * 2 + 3);
        d.profiles.push({
          ...base(f, "faculty", "Dr. " + n, city, [1, 3, 2, 0, 5, 4][i]),
          photo: i + j * 6,
          university,
          department: did,
          skills: special,
          domains: domains.slice(j, j + 2),
          about:
            j === 0
              ? "I work with manufacturers on " +
                focus +
                ". I supervise final year teams from the first visit through prototype review. My recent work includes the " +
                split(history)[j].toLowerCase() +
                "."
              : j === 1
                ? "My lab studies " +
                  focus +
                  ". Teams use " +
                  special.join(", ") +
                  " to document where models and shop measurements diverge."
                : "I supervise engineering teams working on " +
                  focus +
                  ". My students use " +
                  special.slice(0, 2).join(" and ") +
                  " to compare prototype performance with shop-floor measurements.",
          fields: {
            designation: [
              "Associate Professor · FYP Coordinator",
              "Professor",
              "Assistant Professor",
            ][j],
            education: "PhD in " + name,
            specialization: special.join(" · "),
            research: focus,
            achievements:
              "Supervised the " +
              split(history)[j].toLowerCase() +
              " project with the " +
              labs[j % 2].name +
              ".",
            availability: j < 2 ? "Available" : "At capacity",
            contact:
              n.split(" ")[0].toLowerCase() + "@" + university + ".example.org",
            website: "",
          },
        });
        const title = split(history)[j];
        d.experiences.push({
          id: "exp" + i + j,
          owner: did,
          faculty: f,
          title,
          description:
            i === 0
              ? [
                  "A sliding datum let the team check two pump housing sizes without rebuilding the inspection setup.",
                  "The team compared feed rates and counted jams across different bobbin sizes.",
                  "Two jaw profiles were compared under the same bench load before the lighter version was machined.",
                ][j]
              : "A final year team built and evaluated a " +
                title.toLowerCase() +
                " using the " +
                labs[j % 2].name +
                ".",
          contribution:
            "Compared sample data with prototype results using " +
            special.join(" and ") +
            ".",
          skills: special,
          start: "202" + (3 + j) + "-09",
          end: "202" + (4 + j) + "-05",
          image: ["gearbox", "arm", "pcb", "gearbox", "pcb", "arm"][i],
          link: "",
        });
      });
      for (let j = 0; j < 6; j++) {
        const n = i * 6 + j,
          tools =
            n === 0
              ? ["SolidWorks", "FEA", "CAD modeling", "MATLAB"]
              : unique([
                  skills[j % skills.length],
                  skills[(j + 1) % skills.length],
                  skills[0],
                ]);
        d.profiles.push({
          ...base(
            "s" + n,
            "students",
            studentNames[n],
            city,
            [0, 3, 2, 1, 5, 4][i],
          ),
          department: did,
          university,
          photo: j === 0 ? 24 + i : j === 1 ? 18 + i : j === 3 ? 30 + i : -1,
          domains: domains.slice(0, 2),
          skills: tools,
          about:
            n === 0
              ? "I design fixtures for small-batch machining. On our CNC project I model the locating surfaces in SolidWorks and check how the assembly responds to clamping loads. I’m looking for a role in mechanical product design."
              : j % 2
                ? "My main interests are " +
                  focus +
                  ". I’m learning to document experimental results using " +
                  tools.slice(0, 2).join(" and ") +
                  " so another team can reproduce my work."
                : "I study " +
                  name.toLowerCase() +
                  " and enjoy working on " +
                  focus +
                  ". I want to use my experience with " +
                  tools.slice(0, 2).join(" and ") +
                  " to solve design problems in local factories.",
          fields: {
            degree: "BSc " + name,
            year: j === 5 ? "Sixth semester" : "Final year · Semester 7",
            graduation: j === 5 ? "2028" : "2027",
            headline: tools[0] + " · " + domains[0],
            availability: j === 4 ? "At capacity" : "Available",
            specialization: domains[j % domains.length],
            research: focus,
            career: "Product development and " + skills[1],
            languages: j % 2 ? "C++, Python" : "Python, MATLAB",
            hardware: labs[j % 2].name + " equipment",
            education: "Undergraduate studies in " + name,
            certifications: skills[0] + " fundamentals",
            github: "",
            linkedin: "",
            website: "",
          },
        });
      }
    },
  );
  industries.forEach(
    ([name, sector, city, product, representative, ds, cover], i) => {
      const domains = split(ds).map((n) => D[+n]);
      d.profiles.push({
        ...base(
          "c" + i,
          "industries",
          name,
          city,
          [6, 2, 7, 4, 8, 9, 5, 10, 11][i] ?? cover,
        ),
        domains,
        about:
          "We design and supply " +
          product +
          " from our " +
          city +
          " facility. " +
          [
            "Long lead times for worn parts put mill schedules at risk. We share retired assemblies and inspection records with teams evaluating local replacements.",
            "Our test engineers can provide reference boards and recorded waveforms for student validation trials.",
            "Our pilot line lets student teams test sensors and carton handling without interrupting production.",
            "We collect offcuts from each shift so vision teams can test inspection methods across dye lots.",
            "We share sample stampings, tooling limits and load cases with design teams.",
            "Seasonal changes in water demand guide our field trials with growers.",
            "We pair monitored load data with bench tests to help factories plan energy upgrades.",
            "Our inspectors can supply gauged samples to teams building optical measurement tools.",
            "Our integration team builds training rigs for testing new control sequences.",
          ][i],
        fields: {
          sector,
          representative,
          designation: "Engineering Manager",
          size: i % 2 ? "51–100 employees" : "101–250 employees",
          products: product,
          operations: [
            "CNC milling, turning, assembly and load testing",
            "PCB assembly, firmware integration and functional testing",
            "Filling trials, carton handling and line integration",
            "Weaving, fabric finishing and quality inspection",
            "Stamping, fixture design and fatigue testing",
            "Pump assembly and field irrigation trials",
            "Meter calibration, inverter testing and solar installation",
            "CNC turning and dimensional inspection",
            "Control cabinet assembly, machine integration and commissioning",
          ][i],
          research:
            "Reducing downtime through " + domains.join(" and ").toLowerCase(),
          website: "",
        },
      });
    },
  );
  briefs.forEach(
    ([id, i, title, summary, objectives, k, status, image = "", award], j) => {
      const t = templates[k],
        company = "c" + i,
        city = member(d, company).city;
      const p: Project = {
        id,
        title,
        company,
        summary,
        objectives,
        status,
        image,
        figure: imageNames[image as keyof typeof imageNames] || "",
        date:
          status === "Draft"
            ? ""
            : new Date(
                Date.UTC(
                  status === "Completed" ? 2025 : 2026,
                  status === "Completed" ? 8 : 11,
                  11 - j * 6,
                  10,
                  15,
                ),
              ).toISOString(),
        award: award === undefined ? "" : "d" + award,
        skills: split(t[4]),
        domains: unique([D[t[1]], ...member(d, company).domains.slice(0, 1)]),
        problem: [
          "The input shaft still turns freely, but oval bearing seats let the carrier move under load. The housing must fit the original winder without moving the drive motor.",
          "Service technicians have one working board and cabinet drawings. Connector positions and sensor signals must remain compatible with existing harnesses.",
          "Cartons arrive in mixed order with no dedicated space for a second conveyor. A single arm must reach each discharge lane without marking the printed faces.",
          "Shift logs show when a bearing was replaced but contain no trend data from the hours before stoppage.",
          "Glare from the fill line produces double pulses on clear bottles. Missed counts force a manual check at dispatch.",
          "The current lighting changes between shifts. A camera setup must distinguish weave variation from a genuine streak.",
          "The current flange was sized for an earlier load case. The stamping tool limits changes near the mounting holes.",
          "Operators need to isolate a leaking line without dismantling the valve assembly or disturbing the fixed pipe run.",
          "A shared supply conceals consumption during press changeovers. Operators need an idle-load baseline for each machine.",
          "Similar parts pass the inspection point in different orientations and often overlap.",
          "Operators use shims to align each casting with the spindle. A reusable datum would simplify setup across batches.",
          "A network failure leaves a gap in the log even when the sensor remains powered.",
          "Inspectors currently rely on visual sampling and cannot check both faces on every shift.",
          "Manual washing consumes stored water during the driest months and repeated passes add load to the panel frame.",
          "As diameter grows the same drive speed pulls the yarn faster, requiring repeated adjustment.",
        ][j],
        deliverables: [
          "Dimensioned housing drawings, shaft and gear CAD assembly, bearing fit report",
          "Interface map, board layout and bench comparison with the working unit",
          "Reach simulation, jaw designs and recorded carton handling trial",
          "Sensor mount, vibration logs and comparison of wear signatures",
          "Adjustable sensor bracket, counter logic and a belt-speed test report",
          "Labeled fabric samples, lighting specification and defect detection results",
          "Bracket drawings, mass comparison and stress plots for each load case",
          "Cartridge drawings, prototype and service access demonstration",
          "Metering unit, shift load profile and estimate of idle energy use",
          "Pneumatic schematic, control sequence and sorting repeatability log",
          "Fixture assembly, locating pin drawings and repeatability measurements",
          "Sensor node, buffered data log and recovery test results",
          "Camera fixture, inspection algorithm and comparison with gauge results",
          "Brush assembly model, frame analysis and water-use comparison",
          "Encoder interface, winding controller and bench validation log",
        ][j],
        equipment: [t[5]],
        constraints:
          "Use the supplied " +
          ["part samples", "interface drawings", "production data"][j % 3] +
          " and validate results on a bench before any plant trial.",
        budget: String(
          [
            185000, 130000, 320000, 95000, 160000, 215000, 110000, 90000,
            175000, 250000, 145000, 85000, 205000, 115000, 105000,
          ][j],
        ),
        duration: String([6, 4, 9, 6, 3][j % 5]),
        city,
        preferences:
          "Faculty-led FYP team with an initial site visit in " + city + ".",
        link: "",
      };
      d.projects.push(p);
      if (award !== undefined && status !== "Awarded")
        d.assignments.push({
          id: "a" + j,
          project: id,
          supervisor: "f" + award * 3,
          students: [0, 1].map((n) => "s" + (award * 6 + n)),
          by: "f" + award * 3,
          date: new Date(Date.parse(p.date) + 86400000 * 14).toISOString(),
        });
    },
  );
  const req = (
    name: string,
    i: number,
    fromIndustry: boolean,
    status: Request["status"],
    message: string,
  ) => {
    const p = projectBy(d, name),
      id = "r" + d.requests.length,
      by = fromIndustry ? p.company : "f" + 3 * i;
    const accepted = ["Awarded", "Accepted"].includes(status);
    d.requests.push({
      id,
      project: name,
      department: "d" + i,
      fromIndustry,
      by,
      date: new Date(Date.parse(p.date) + 86400000).toISOString(),
      status,
      message,
      scope: {
        ...initialScope(
          p,
          accepted
            ? (
                {
                  bottle:
                    "Build a slotted sensor mount, vary the beam angle and compare counts against a manual tally.",
                  energy:
                    "Log a full shift and compare idle intervals with the press operator’s notes.",
                  mount:
                    "Model the fixed bolt pattern, vary rib depth and compare flange stresses under the same loading.",
                  irrigation:
                    "Measure the existing bore and check cartridge removal on a section of pipe.",
                  sort: "Use the PLC bench to coordinate the diverter and run a mixed sample batch.",
                  fixture:
                    "Locate the casting from its machined bore and measure alignment after repeated changeovers.",
                  inspection:
                    "Record end faces under ring lighting and compare flagged burrs with gauge readings.",
                } as Record<string, string>
              )[name]
            : "",
        ),
        supervisor: "f" + 3 * i,
      },
      confirmed: status === "Awarded" ? ["industry", "faculty"] : [],
      signed: status === "Awarded" ? ["industry", "faculty"] : [],
      history: [],
    });
  };
  req(
    "drive",
    3,
    false,
    "Pending",
    "Our simulation group can assess housing stresses. Can you share the bearing layout?",
  );
  req(
    "motor",
    0,
    true,
    "Pending",
    "Could your team help us check the mounting envelope and cooling clearance?",
  );
  req(
    "robot",
    1,
    true,
    "Pending",
    "Can we evaluate a carton handling prototype in your robotics lab?",
  );
  req(
    "bottle",
    0,
    false,
    "Accepted",
    "We can design a sensor bracket and test the sight line with your controls engineer.",
  );
  req(
    "energy",
    4,
    true,
    "Accepted",
    "Please bring your power analyzer to the initial site visit.",
  );
  req(
    "fabric",
    0,
    false,
    "Declined",
    "We can build a camera mount and test lighting.",
  );
  req(
    "drive",
    5,
    true,
    "Withdrawn",
    "Would your team have access to a CMM for housing inspection?",
  );
  for (const p of d.projects.filter((p) => p.award))
    req(
      p.id,
      Number(p.award.slice(1)),
      true,
      "Awarded",
      "We would like to collaborate on the proposed design and validation study.",
    );
  d.interests = ["robot", "drive", "fabric", "bottle"].map((project, i) => ({
    id: "int" + i,
    project,
    student: ["s0", "s3", "s2", "s6"][i],
    faculty: i === 3 ? "f3" : "f0",
    message: [
      "I can model the gripper jaws in SolidWorks.",
      "I have measured gears in the manufacturing lab.",
      "I can design a repeatable fixture for the camera.",
      "I have built counters using photoelectric sensors.",
    ][i],
    date: projectBy(d, project).date,
    status: "Pending",
    reason: "",
    reviewer: "",
  }));
  d.experiences.push({
    id: "personal",
    owner: "s0",
    title: "Lightweight clamp redesign",
    description:
      "The workshop needed a lighter clamp for small parts. A comparison of two jaw profiles led to a removable jaw that fits the existing base.",
    start: "2025-09",
    end: "2026-03",
    image: "gearbox",
    contribution: "Modeled mounting stresses and designed the removable jaw.",
    skills: ["FEA", "SolidWorks"],
    link: "",
    faculty: "",
  });
  d.patents = [
    "Self-centering collet for thin tubes",
    "Adaptive gripper for fragile parts",
    "Low-noise current sensing board",
    "Passive heat sink for compact drives",
    "Energy harvesting for rotating machinery",
    "Optical gauge for turned shafts",
  ].map((title, i) => ({
    id: "pat" + i,
    title,
    owner: "d" + i,
    team: member(d, "f" + 3 * i).name + " · " + member(d, "d" + i).labs[0].name,
    domain: member(d, "d" + i).domains[0],
    problem: [
      "Jaw pressure distorts thin walls.",
      "Rigid fingers crack delicate housings.",
      "Switching noise disrupts sensor feedback.",
      "Dust shortens cooling fan life.",
      "Battery changes disrupt vibration monitoring.",
      "Manual sampling misses out-of-round parts.",
    ][i],
    description: [
      "A segmented sleeve spreads clamping force across a larger area.",
      "Compliant links redistribute forces across uneven surfaces.",
      "Differential routing separates current signals from switching loops.",
      "A fin array directs convection past the drive housing.",
      "A tuned transducer charges a small storage capacitor from vibration.",
      "Two optical paths compare shaft diameters during rotation.",
    ][i],
    applications: [
      "Tube machining",
      "Packaging and ceramics",
      "Industrial motor controls",
      "Passive cabinet cooling",
      "Remote machine sensing",
      "Precision machining",
    ][i],
    status: (
      ["Patent pending", "Research prototype", "Granted patent"] as const
    )[i % 3],
    image: "pat" + i,
  }));
  d.inquiries = [
    {
      id: "q0",
      company: "c7",
      representative: member(d, "c7").fields.representative,
      department: "d0",
      patent: "pat0",
      message:
        "Can we evaluate the sleeve on thin stainless pump liners? We can bring three wall thicknesses and our inspection reports.",
      date: "2026-12-09T08:30:00Z",
      status: "Pending",
      response: "",
      reviewer: "",
      updated: "",
    },
    {
      id: "q1",
      company: "c0",
      representative: member(d, "c0").fields.representative,
      department: "d3",
      patent: "pat3",
      message:
        "Could we compare your heat sink against fan cooling on a lint-exposed textile drive?",
      date: "2026-12-05T11:00:00Z",
      status: "Under Discussion",
      response:
        "Please share the housing envelope and a typical temperature log so we can plan a bench comparison.",
      reviewer: "f9",
      updated: "2026-12-07T10:15:00Z",
    },
  ];
  for (const i of d.inquiries)
    d.notifications.push({
      id: "commercial-" + i.id,
      recipient: i.updated ? i.company : "f0",
      date: i.updated || i.date,
      title:
        (i.updated
          ? "Research team responded · "
          : "New commercial inquiry · ") +
        d.patents.find((p) => p.id === i.patent)!.title,
      url: "/commercial/" + i.id,
      read: false,
    });
  d.accounts = (Object.keys(loginRoles) as Account["role"][]).map(
    (role, i) => ({
      id: "account-" + role,
      email: role + "@demo.synapse.pk",
      role,
      person: ["c0", "f0", "s0", ""][i],
    }),
  );
  d.taxonomy = [
    ...D.map((name) => ({ id: name, name, kind: "domain" as const })),
    ...unique([...d.profiles, ...d.projects].flatMap((x) => x.skills)).map(
      (name) => ({ id: "skill-" + name, name, kind: "skill" as const }),
    ),
  ];
  // Derive the initial inbox from the same events as the dashboards.
  for (const r of d.requests.filter((r) => r.status === "Pending")) {
    const p = projectBy(d, r.project);
    for (const x of d.profiles.filter((x) =>
      r.fromIndustry
        ? x.kind === "faculty" && x.department === r.department
        : x.id === p.company,
    )) {
      d.notifications.push({
        id: r.id + "-" + x.id,
        date: r.date,
        recipient: x.id,
        title: "New collaboration request · " + p.title,
        url: "/requests/" + r.id,
        read: false,
      });
    }
  }
  for (const i of d.interests) {
    d.notifications.push({
      id: "note-" + i.id,
      date: i.date,
      recipient: i.faculty,
      title: "Student interest · " + projectBy(d, i.project).title,
      url: "/interests",
      read: false,
    });
  }
  for (const a of d.assignments) {
    const p = projectBy(d, a.project);
    for (const id of [a.supervisor, ...a.students, p.company])
      d.notifications.push({
        id: a.id + "-" + id,
        date: a.date,
        recipient: id,
        title: "Team assigned · " + p.title,
        url: "/projects/" + a.project,
        read: p.status === "Completed",
      });
  }
  d.notifications.sort((a, b) => b.date.localeCompare(a.date));
  return d;
}
