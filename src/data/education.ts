// Keep every claim here verifiable: no invented metrics, users or features.

export const education = {
  degree: {
    school: "Royal University of Phnom Penh",
    program: "Bachelor's degree, Information Technology Engineering",
    detail: "Four-year degree program",
    period: "Jan 2021 – Jul 2025",
  },
  training: {
    school: "HRD Center",
    program: "IT Expert Training",
    totalHours: 1469,
    stages: [
      {
        name: "Basic Blockchain Development",
        dates: "Feb 5 – Jul 11, 2024",
        hours: 864,
      },
      {
        name: "Advanced Blockchain Development",
        dates: "Aug 2 – Dec 5, 2024",
        hours: 605,
      },
    ],
    topics: [
      {
        title: "Java and Spring",
        items: [
          "Java J2SE and OOP",
          "J2EE, Maven and MVC",
          "Spring Boot",
          "Spring JPA and MyBatis",
          "REST APIs",
          "Spring Security and JWT",
        ],
      },
      {
        title: "Web",
        items: ["Next.js and React", "Redux", "Tailwind CSS"],
      },
      { title: "Data", items: ["PostgreSQL", "MySQL"] },
      {
        title: "Cloud and operations",
        items: ["Google Cloud", "AWS", "Linux", "Shell scripting"],
      },
      {
        title: "Blockchain",
        items: [
          "Golang API development",
          "Hyperledger Fabric",
          "Chaincode and smart contracts",
          "Blockchain deployment and SDLC",
        ],
      },
    ],
  },
};
