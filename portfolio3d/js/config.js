/* ===== EDIT EVERYTHING HERE ===== */
const CONFIG = {
  name: "Harshitha",
  eyebrow: "BUILDING WEB APPLICATIONS END TO END",
  role: "JAVA FULL STACK DEVELOPER",
  tagline: "From database to user interface, I build reliable, scalable web apps.",
  email: "harshithapesarapati@gmail.com",
  phone: "",   // add your number, e.g. "+91 98765 43210" (card is hidden while empty)
  location: "Bengaluru, India",
  experience: "Fresher",
  linkedin: "https://www.linkedin.com/in/harshithapesarapati/",   // "" hides it
  github: "https://github.com/Harshitha29-2005",              // "" hides it
  portrait: "assets/me.png",
  accent: "#a855f7",
  about: [
    "I'm a Java Full Stack Developer who enjoys building complete web applications, from the database and server logic to a clean, responsive user interface.",
    "On the backend I work with Java, Spring Boot, REST APIs and MySQL. On the frontend I use HTML, CSS, JavaScript and React to turn ideas into fast, user-friendly products. I care about clean code, solid architecture and learning new technologies, including Generative AI."
  ],
  internship: "INTERNSHIP: Java Full Stack Web Development, TAP Academy",
  internshipInfo: {   // Internship screen. Edit freely. period "" hides the date chip.
    role: "Java Full Stack Web Development",
    org: "TAP ACADEMY",
    place: "Bengaluru, India",
    period: "",
    points: [
      "Built complete web applications with Java, Spring Boot, REST APIs and MySQL.",
      "Created responsive user interfaces with HTML, CSS, JavaScript and React.",
      "Worked with Git and GitHub for version control and clean, reviewable code.",
      "Practised database design, server-side logic and connecting the front end to the back end."
    ]
  },
  toolkit: ["Java", "Spring Boot", "REST APIs", "MySQL", "React", "JavaScript", "Git & GitHub"],
  projects: [   // up to 4 shown. img: your screenshot (assets/x.png, needs local server) - otherwise a sample mockup is drawn (mock: "food" | "tracker"). link: URL opened on click (GitHub repo, live demo, case study...). Empty = opens your GitHub profile
    { title: "Online Food Delivery Application", tag: "Food Delivery Platform", color: "#c2410c", img: "", mock: "food", link: "" },
    { title: "Job Application Tracker",          tag: "Job Search Tool",        color: "#1d4ed8", img: "", mock: "tracker", link: "" },
    { title: "Student Placement Management",     tag: "Campus Placement System", color: "#047857", img: "", mock: "placement", link: "" }  // TODO: paste your GitHub repo URL in link
  ],
  certificates: [  // up to 3. org = issuer name (e.g. "UDEMY", "NXTWAVE") - set link to the certificate URL
    { org: "TAP ACADEMY", title: "Java Full Stack Development", desc: "Covers Java, Spring Boot, databases and front-end technologies for building complete web applications.", link: "assets/certificate-tap-academy.png", thumb: "assets/certificate-tap-academy.png" },
    { org: "CERTIFICATION", title: "Datavalley", desc: "Covers generative AI fundamentals, large language models and prompt engineering.", link: "assets/Bootcamp.png", thumb: "assets/Bootcamp.png" },
    { org: "INFOSYS SPRINGBOARD", title: "The MERN Stack & FSD", desc: "Course completion certificate, October 2024.", link: "assets/certificate-infosys-mern.png", thumb: "assets/certificate-infosys-mern.png" }
  ],
  skills: ["Java", "Python", "MySQL", "HTML", "CSS", "JavaScript", "React.js", "JSP", "Node.js"],   // technical skills (languages, frameworks, concepts)
  skillGroups: [   // shown as cards on the Skills screen. icon: code | web | db | cube | tools | chart | people
    { title: "Programming Languages", icon: "code",   items: ["Java", "Python"] },
    { title: "Web Development",       icon: "web",    items: ["HTML", "CSS", "JavaScript", "JSP"] },
    { title: "Databases",             icon: "db",     items: ["MySQL"] },
    { title: "Frameworks & Libraries",icon: "cube",   items: ["Spring Boot", "React.js", "Node.js"] },
    { title: "Tools & Platforms",     icon: "tools",  items: ["GitHub", "VS Code", "Eclipse"] },
    { title: "Data & Analytics",      icon: "chart",  items: ["Power BI", "Excel"] },
    { title: "Soft Skills",           icon: "people", items: ["Problem Solving", "Communication"] }
  ]
};
