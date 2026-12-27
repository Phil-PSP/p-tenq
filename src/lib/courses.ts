export const courseTopics = ["web", "programming", "data-ai", "tools", "network-security", "cloud-devops"] as const;
export type CourseTopic = typeof courseTopics[number];

type Course = {
  title: string;
  provider: string;
  topic: CourseTopic;
  summary: string;
  url: `https://${string}`;
};

export const courses: readonly Course[] = [
  {
    title: "Learn Web Development",
    provider: "MDN",
    topic: "web",
    summary: "Learn semantic HTML, CSS layout, JavaScript and accessibility through tutorials and browser exercises.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
  },
  {
    title: "Foundations",
    provider: "The Odin Project",
    topic: "web",
    summary: "Build small web projects while learning HTML, CSS, JavaScript and the development workflow.",
    url: "https://www.theodinproject.com/paths/foundations/courses/foundations",
  },
  {
    title: "CS50x",
    provider: "Harvard University",
    topic: "programming",
    summary: "Explore computational thinking, algorithms and data structures through lectures and problem sets.",
    url: "https://cs50.harvard.edu/x/",
  },
  {
    title: "CS50’s Introduction to Programming with Python",
    provider: "Harvard University",
    topic: "programming",
    summary: "Write Python programs with functions, exceptions, tests and files.",
    url: "https://cs50.harvard.edu/python/",
  },
  {
    title: "Get Started with Python Programming",
    provider: "Microsoft Learn",
    topic: "programming",
    summary: "Practice Python fundamentals through short exercises on variables, input and decision-making.",
    url: "https://learn.microsoft.com/training/paths/get-started-with-python-fundamentals/",
  },
  {
    title: "Learn SQL",
    provider: "SQLBolt",
    topic: "data-ai",
    summary: "Query tables, join data and calculate aggregates through interactive SQL lessons.",
    url: "https://sqlbolt.com/",
  },
  {
    title: "Pandas",
    provider: "Kaggle Learn",
    topic: "data-ai",
    summary: "Use Python to select, group, combine and clean tabular data in hands-on exercises.",
    url: "https://www.kaggle.com/learn/pandas",
  },
  {
    title: "Elements of AI",
    provider: "University of Helsinki and MinnaLearn",
    topic: "data-ai",
    summary: "Explore AI concepts, applications and limitations with practical exercises for beginners.",
    url: "https://www.elementsofai.com/",
  },
  {
    title: "Introduction to GitHub",
    provider: "GitHub Skills",
    topic: "tools",
    summary: "Learn branches, commits and pull requests by working through a guided GitHub repository.",
    url: "https://github.com/skills/introduction-to-github",
  },
  {
    title: "Get Started with Docker Containers",
    provider: "Docker Learn",
    topic: "tools",
    summary: "Run a container, persist its data and start a multi-container app with Docker Compose.",
    url: "https://docs.docker.com/learn/paths/get-started-with-docker-containers/",
  },
  {"title":"Full Stack Open","provider":"University of Helsinki","topic":"web","summary":"Build React applications and Node.js APIs after learning programming, Git and web fundamentals.","url":"https://fullstackopen.com/en/about/"},
  {"title":"Fundamentals of Computer Networking","provider":"Microsoft Learn","topic":"network-security","summary":"Understand network types, devices, addressing, TCP/IP, DNS and ports.","url":"https://learn.microsoft.com/en-us/training/modules/network-fundamentals/"},
  {"title":"Introduction to Cybersecurity","provider":"Cisco Networking Academy","topic":"network-security","summary":"Study digital safety, threats, and ways to protect people and organizations.","url":"https://www.netacad.com/courses/introduction-to-cybersecurity?courseLang=en-US"},
  {"title":"Describe the Concepts of Cybersecurity","provider":"Microsoft Learn","topic":"network-security","summary":"Explore authentication, authorization, cryptography, and defensive controls.","url":"https://learn.microsoft.com/en-us/training/paths/describe-basic-concepts-of-cybersecurity/"},
  {"title":"Describe Cloud Concepts","provider":"Microsoft Learn","topic":"cloud-devops","summary":"Understand cloud deployment models, shared responsibility and service types.","url":"https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/"},
  {"title":"Learn Kubernetes Basics","provider":"Kubernetes","topic":"cloud-devops","summary":"Once comfortable with containers, use the official tutorials to deploy, scale and update a sample application in a practice cluster.","url":"https://kubernetes.io/docs/tutorials/kubernetes-basics/index.html"},
];
