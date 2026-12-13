import { type DB, type Project, type Profile, linked, unique } from "./data";
export const domains = [
  "CAD and mechanical design",
  "Industrial automation",
  "Embedded systems",
  "PCB design",
  "Robotics",
  "Control systems",
  "Reverse engineering",
  "Manufacturing",
  "FEA and simulation",
  "CFD",
  "IoT",
  "Machine vision",
  "Energy systems",
];
export const templates = [
  [
    "Industrial automation",
    1,
    "Automate a repetitive production step and compare cycle times.",
    "Control sequence, wiring diagram and bench demonstration",
    "PLC, Sensors, HMI",
    "PLC bench",
  ],
  [
    "PCB design",
    3,
    "Lay out and validate a controller board within the enclosure.",
    "Schematic, PCB layout and test report",
    "KiCad, PCB layout, Soldering",
    "Oscilloscope",
  ],
  [
    "Reverse engineering",
    6,
    "Reconstruct a replacement part from a worn sample.",
    "Measured drawings, CAD assembly and fit check",
    "Metrology, SolidWorks, CAD modeling",
    "CMM",
  ],
  [
    "Mechanical component design",
    0,
    "Reduce part mass while retaining mounting geometry.",
    "CAD assembly, stress analysis and drawings",
    "CAD modeling, SolidWorks, FEA",
    "CAD workstation",
  ],
  [
    "Embedded systems",
    2,
    "Build a sensor interface and evaluate signal quality.",
    "Firmware, interface diagram and logged readings",
    "C++, STM32, Sensors",
    "Oscilloscope",
  ],
  [
    "Machine vision",
    11,
    "Detect visible surface defects under different lighting.",
    "Annotated image set, detection model and validation results",
    "Python, OpenCV, Image processing",
    "Vision camera",
  ],
  [
    "Robotics",
    4,
    "Evaluate a gripper and its reach for part handling.",
    "Reach study, gripper model and demonstration",
    "ROS, Kinematics, CAD modeling",
    "Robot arm",
  ],
  [
    "Energy monitoring",
    12,
    "Identify machine-level energy consumption patterns.",
    "Metering prototype, consumption log and recommendations",
    "Power electronics, Sensors, IoT",
    "Power analyzer",
  ],
  [
    "Engineering simulation",
    8,
    "Check design performance under measured loads.",
    "Simulation model, validation and sensitivity report",
    "ANSYS, FEA, CAD modeling",
    "CAD workstation",
  ],
] as const;
const keywords = [
  /automat|plc|packag|conveyor|sorting/i,
  /pcb|circuit|board/i,
  /reverse|replica|reconstruct|imported/i,
  /gear|mount|bracket|mechanical|machin|\bcad\b/i,
  /embedded|firmware|microcontroller|sensor/i,
  /vision|camera|defect|image/i,
  /robot|grip/i,
  /energy|power|solar|electric/i,
  /simulation|stress|fea\b|ansys/i,
];
export function suggest(s: string) {
  const t = templates.filter((_, i) => keywords[i].test(s));
  return {
    domains: unique([
      ...t.map((x) => domains[x[1]]),
      ...[/control/i, /manufactur/i, /cfd|fluid/i, /iot|wireless/i].flatMap(
        (re, i) => (re.test(s) ? [domains[[5, 7, 9, 10][i]]] : []),
      ),
    ]),
    skills: unique(t.flatMap((x) => x[4].split(", "))),
  };
}
export const weights = {
  skills: 40,
  experience: 25,
  equipment: 15,
  time: 15,
  location: 5,
};
const same = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();
const hit = (need: string[], have: string[]) =>
  need.filter((t) => have.some((v) => same(t, v)));
const ratio = (n: number, total: number) => (total ? n / total : 0);
export function match(d: DB, p: Project, dept: Profile) {
  const staff = d.profiles.filter(
    (x) => x.department === dept.id && x.kind === "faculty",
  );
  const skills = hit(p.skills, [
    ...dept.skills,
    ...staff.flatMap((f) => f.skills),
  ]);
  const past = [
    ...d.experiences.filter((e) => e.owner === dept.id),
    ...linked(d, dept).filter((x) => x.status === "Completed" && x.id !== p.id),
  ];
  const related = past.filter((x) => hit(p.skills, x.skills).length);
  const exp = hit(
    p.skills,
    past.flatMap((x) => x.skills),
  );
  const equipment = p.equipment.filter((t) =>
    dept.labs.some((l) =>
      (l.name + " " + l.description).toLowerCase().includes(t.toLowerCase()),
    ),
  );
  const duration = Number(p.duration),
    available =
      Number(dept.fields.teams) > 0 &&
      staff.some((f) => f.fields.availability === "Available");
  const fits = duration > 0 && duration <= Number(dept.fields.duration);
  const local = !!p.city && same(p.city, dept.city);
  const parts = [
    ratio(skills.length, p.skills.length),
    ratio(exp.length, p.skills.length),
    ratio(equipment.length, p.equipment.length),
    (Number(available) + Number(fits)) / 2,
    Number(local),
  ];
  const score = Math.round(
    Object.values(weights).reduce((s, w, i) => s + w * parts[i], 0),
  );
  const gaps = [
    ...p.skills.filter((t) => !skills.includes(t)),
    ...p.equipment.filter((t) => !equipment.includes(t)),
  ];
  return {
    points: Object.values(weights).map((w, i) => w * parts[i]),
    score,
    skills,
    related,
    equipment,
    staff: staff.filter((f) => hit(p.skills, f.skills).length),
    gaps,
    available,
    fits,
    local,
  };
}
