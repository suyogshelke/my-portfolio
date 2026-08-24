/**
 * AUTO-GENERATED — do not edit by hand.
 *
 * Mirror of backend/data/portfolio.js, bundled so the site still renders
 * if the API is unreachable. Regenerate after editing the backend data:
 *
 *     node scripts/sync-content.js
 */

export const fallbackPortfolio = {
  "profile": {
    "name": "Suyog Shelke",
    "initials": "SS",
    "handle": "suyogshelke",
    "roles": [
      "full-stack web apps",
      "Java + Spring backends",
      "React interfaces",
      "data-driven tools"
    ],
    "tagline": "Software engineer in the making",
    "location": "Pune, Maharashtra, India",
    "status": "Open to SDE internships and 2027 new-grad roles",
    "available": true,
    "email": "suyog2551@gmail.com",
    "phone": "+91 82758 53597",
    "resumeFile": "suyog-shelke-resume.pdf",
    "summary": "I am an MCA student at MIT World Peace University, Pune, building full-stack web applications with Java, React and Node. Two software internships taught me the part school does not: reading someone else’s code, finding the slow line, and shipping something that holds up. I am looking for a software engineering role where I can keep doing that with people who are better at it than me.",
    "bio": [
      "I started with C++ in my first year because it was on the syllabus, then stayed with programming because debugging turned out to be the most satisfying puzzle I had found. A BCA in Applied Data Science gave me the statistics; the MCA is giving me the engineering.",
      "Most of what I know how to do I learned by breaking a project and fixing it. The Civic System app taught me database design because I modelled it wrong the first time. My internship at EISystems taught me profiling because my code was slow and someone senior showed me why.",
      "Outside the editor I open the batting for my college side, run a cricket YouTube channel, and lose evenings to GTA V. I am also four languages deep, which is mostly useful for ordering food."
    ],
    "socials": [
      {
        "label": "GitHub",
        "handle": "@Suyogshelke",
        "url": "https://github.com/Suyogshelke",
        "icon": "github"
      },
      {
        "label": "LinkedIn",
        "handle": "suyog-shelke",
        "url": "https://linkedin.com/in/suyog-shelke-46700b2a8",
        "icon": "linkedin"
      },
      {
        "label": "Email",
        "handle": "suyog2551@gmail.com",
        "url": "mailto:suyog2551@gmail.com",
        "icon": "mail"
      }
    ]
  },
  "stats": [
    {
      "value": 8.01,
      "suffix": "/10",
      "label": "BCA CGPA",
      "note": "Applied Data Science",
      "decimals": 2
    },
    {
      "value": 92.4,
      "suffix": "%",
      "label": "Class X",
      "note": "Yeshwant Vidyalaya",
      "decimals": 1
    },
    {
      "value": 2,
      "suffix": "",
      "label": "Internships",
      "note": "Python + data science",
      "decimals": 0
    },
    {
      "value": 30,
      "suffix": "%",
      "label": "Runtime errors cut",
      "note": "At EISystems",
      "decimals": 0
    }
  ],
  "experience": [
    {
      "id": "mainflow",
      "role": "Software Intern, Data Science",
      "company": "Main Flow Services and Technologies",
      "type": "Internship",
      "start": "Jul 2024",
      "end": "Sep 2024",
      "duration": "2 months",
      "location": "Remote — Noida, Uttar Pradesh",
      "summary": "Joined a data science pod and shipped Python work against real datasets instead of tutorial ones.",
      "highlights": [
        "Built and delivered two end-to-end Python projects over an eight-week engagement, from raw data to a documented result.",
        "Wrote the cleaning and transformation layer for datasets that arrived inconsistent, which is where most of the actual time went.",
        "Reviewed my approach weekly with senior engineers and learned to defend a design decision out loud."
      ],
      "stack": [
        "Python",
        "pandas",
        "NumPy",
        "Data Science"
      ]
    },
    {
      "id": "eisystems",
      "role": "Software Intern",
      "company": "EISystems Technologies",
      "type": "Internship",
      "start": "Jun 2024",
      "end": "Jul 2024",
      "duration": "2 months",
      "location": "Ghaziabad, Uttar Pradesh",
      "summary": "Python-focused internship where I spent most of my time making existing code correct and faster.",
      "highlights": [
        "Cut runtime errors by 30% across the assigned modules by adding input validation and replacing brittle control flow.",
        "Refactored nested loops into dictionary lookups after profiling showed where the time was actually going.",
        "Applied OOP and file handling properly for the first time — the difference between passing an assignment and writing something maintainable."
      ],
      "stack": [
        "Python",
        "OOP",
        "Data Structures",
        "File Handling",
        "Debugging"
      ]
    }
  ],
  "projects": [
    {
      "id": "civic-system",
      "name": "Civic System",
      "category": "web",
      "featured": true,
      "role": "Full Stack Developer",
      "period": "2025 — 2026",
      "status": "Active",
      "blurb": "A civic issue reporting platform for residents and municipal staff.",
      "description": "Residents file a complaint with a location and a photo; staff triage it from a dashboard and the reporter can follow the status. I designed the schema, wrote the servlet layer and built both interfaces.",
      "highlights": [
        "Normalised the MySQL schema across users, complaints, departments and status history after the first flat design made reporting queries painful.",
        "Used Firebase for auth and image storage so the Java layer only handles application logic.",
        "Currently porting the frontend to React and evaluating MongoDB for the complaint documents."
      ],
      "stack": [
        "Java",
        "MySQL",
        "Firebase",
        "JSP",
        "Servlets"
      ],
      "links": [
        {
          "label": "Source",
          "url": "https://github.com/suyogshelke/project-CivicSystem"
        }
      ]
    },
    {
      "id": "lyric-extractor",
      "name": "Lyric Extractor",
      "category": "data",
      "featured": true,
      "role": "Developer",
      "period": "Jun 2024 — Jul 2024",
      "status": "Shipped",
      "blurb": "A desktop app that fetches song lyrics from a title and artist.",
      "description": "A Tkinter GUI over a lyrics API. You type a song and an artist, it handles the request, the misses and the messy responses, and prints clean formatted lyrics.",
      "highlights": [
        "Wrapped the API in a small client that handles rate limits, timeouts and missing tracks instead of crashing on them.",
        "Kept the fetch off the UI thread so the window stays responsive while a request is in flight.",
        "Caches results in memory so re-searching the same track is instant."
      ],
      "stack": [
        "Python",
        "Tkinter",
        "REST APIs",
        "Requests"
      ],
      "links": [
        {
          "label": "Source",
          "url": "https://github.com/Suyogshelke"
        }
      ]
    },
    {
      "id": "portfolio",
      "name": "This Portfolio",
      "category": "web",
      "featured": false,
      "role": "Designer + Developer",
      "period": "2026",
      "status": "Live",
      "blurb": "A React front end over an Express API, animated entirely in CSS.",
      "description": "Every word on this site is served by a Node endpoint, so updating my resume means editing one data file. The motion — tilt, reveals, counters, the cursor light on my name — is hand-written CSS and a few small hooks, no animation library.",
      "highlights": [
        "Content comes from GET /api/portfolio with a bundled fallback so the page still renders if the API is down.",
        "Reveal, tilt, count-up and typewriter are four custom hooks totalling under 200 lines.",
        "Every animation is disabled automatically under prefers-reduced-motion."
      ],
      "stack": [
        "React",
        "Vite",
        "Node.js",
        "Express",
        "CSS"
      ],
      "links": [
        {
          "label": "Source",
          "url": "https://github.com/Suyogshelke"
        }
      ]
    },
    {
      "id": "cricket-corner",
      "name": "Cricket Corner",
      "category": "creative",
      "featured": false,
      "role": "Creator + Editor",
      "period": "2023 — present",
      "status": "Ongoing",
      "blurb": "A cricket YouTube channel I write, edit and publish.",
      "description": "Match breakdowns and explainer videos. I write the script, record the narration, cut the video and manage the upload schedule — which has taught me more about holding an audience’s attention than any design article.",
      "highlights": [
        "Scripted and edited a library of narrated cricket explainers end to end.",
        "Built a repeatable production pipeline so a video goes from idea to publish without rework.",
        "Reading retention graphs is basically user analytics for storytelling."
      ],
      "stack": [
        "Video Editing",
        "Scripting",
        "Narration",
        "Media Management"
      ],
      "links": []
    }
  ],
  "skills": [
    {
      "group": "Languages",
      "icon": "code",
      "items": [
        {
          "name": "Java",
          "level": 85
        },
        {
          "name": "Python",
          "level": 82
        },
        {
          "name": "C++",
          "level": 74
        },
        {
          "name": "JavaScript",
          "level": 78
        },
        {
          "name": "SQL",
          "level": 76
        }
      ]
    },
    {
      "group": "Frameworks & Libraries",
      "icon": "layers",
      "items": [
        {
          "name": "React",
          "level": 76
        },
        {
          "name": "Node.js / Express",
          "level": 72
        },
        {
          "name": "pandas / NumPy",
          "level": 70
        },
        {
          "name": "Tkinter",
          "level": 68
        }
      ]
    },
    {
      "group": "Data & Storage",
      "icon": "database",
      "items": [
        {
          "name": "MySQL",
          "level": 78
        },
        {
          "name": "SQLite",
          "level": 72
        },
        {
          "name": "Firebase",
          "level": 65
        }
      ]
    },
    {
      "group": "Tools & Platforms",
      "icon": "terminal",
      "items": [
        {
          "name": "Git & GitHub",
          "level": 80
        },
        {
          "name": "VS Code",
          "level": 88
        },
        {
          "name": "IntelliJ IDEA",
          "level": 70
        }
      ]
    }
  ],
  "strengths": [
    {
      "title": "Logical problem solving",
      "detail": "I break a problem down before I open the editor. Usually."
    },
    {
      "title": "Communication",
      "detail": "Comfortable explaining a technical decision to someone non-technical."
    },
    {
      "title": "Adaptability",
      "detail": "Two internships in two different stacks in one summer."
    },
    {
      "title": "Time management",
      "detail": "Full-time MCA, side projects and a YouTube channel in the same week."
    },
    {
      "title": "Teamwork",
      "detail": "I would rather ask early than block a team for two days."
    }
  ],
  "languages": [
    {
      "name": "English",
      "level": "Professional"
    },
    {
      "name": "Hindi",
      "level": "Native"
    },
    {
      "name": "Marathi",
      "level": "Native"
    },
    {
      "name": "German",
      "level": "Elementary (A1)"
    }
  ],
  "education": [
    {
      "degree": "Master of Computer Applications",
      "short": "M.C.A",
      "institute": "MIT World Peace University",
      "place": "Pune",
      "start": "2025",
      "end": "2027",
      "score": "7.47",
      "scoreMax": 10,
      "scoreLabel": "CGPA",
      "current": true,
      "note": "Advanced algorithms, software engineering, distributed systems."
    },
    {
      "degree": "B.C.A. — Applied Data Science",
      "short": "B.C.A",
      "institute": "MIT College of Management",
      "place": "Pune",
      "start": "2022",
      "end": "2025",
      "score": "8.01",
      "scoreMax": 10,
      "scoreLabel": "CGPA",
      "current": false,
      "note": "Statistics, machine learning foundations, database systems."
    },
    {
      "degree": "Class XII — Science",
      "short": "XII",
      "institute": "Rajarshi Shahu Junior Science College",
      "place": "Maharashtra",
      "start": "2021",
      "end": "2021",
      "score": "87",
      "scoreMax": 100,
      "scoreLabel": "Marks",
      "current": false,
      "note": "Physics, Chemistry, Mathematics."
    },
    {
      "degree": "Class X",
      "short": "X",
      "institute": "Yeshwant Vidyalaya",
      "place": "Maharashtra",
      "start": "2019",
      "end": "2019",
      "score": "92.40",
      "scoreMax": 100,
      "scoreLabel": "Marks",
      "current": false,
      "note": "Distinction."
    }
  ],
  "certifications": [
    {
      "name": "Artificial Intelligence Foundations: Machine Learning",
      "issuer": "LinkedIn Learning",
      "date": "Dec 2024",
      "year": 2024,
      "topics": [
        "Supervised learning",
        "Model evaluation"
      ]
    },
    {
      "name": "Data Science with R and Python",
      "issuer": "Udemy",
      "date": "May 2023",
      "year": 2023,
      "topics": [
        "R",
        "Python",
        "Visualisation"
      ]
    },
    {
      "name": "C & C++ Programming",
      "issuer": "Udemy",
      "date": "Dec 2022",
      "year": 2022,
      "topics": [
        "Pointers",
        "Memory",
        "STL"
      ]
    }
  ],
  "workshops": [
    {
      "name": "Problem Solving Bootcamp",
      "detail": "Five days on logical thinking, interview patterns and project design.",
      "date": "2024"
    }
  ],
  "interests": [
    {
      "name": "Cricket",
      "detail": "Opening batsman, college side",
      "icon": "cricket"
    },
    {
      "name": "Content creation",
      "detail": "Scripting and editing video",
      "icon": "video"
    },
    {
      "name": "PC gaming",
      "detail": "GTA V, Phasmophobia",
      "icon": "game"
    },
    {
      "name": "Mathematics",
      "detail": "Statistics and probability",
      "icon": "sigma"
    }
  ],
  "contact": {
    "heading": "Let us talk",
    "blurb": "I read every message. If you are hiring, collaborating on something, or just want to argue about cricket, the form works and so does my inbox.",
    "responseTime": "Usually replies within a day"
  },
  "meta": {
    "builtWith": [
      "React",
      "Vite",
      "Node.js",
      "Express",
      "CSS"
    ],
    "year": 2026,
    "version": "2.0.0"
  }
};
