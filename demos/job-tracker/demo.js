/* Demo mode for the Job Application Tracker, shown inside the portfolio.
   app.js, auth.js, index.html and styles.css are copies of the real frontend
   (github.com/Zackary142/job-application-tracker). This file stands in for the
   API: it answers the same routes from example data held in memory, so there is
   no sign-in, nothing is saved, and reloading starts again. */

// No Cognito client id switches sign-in off, the same as running it locally.
window.APP_CONFIG = { apiUrl: "/demo-api" };

(() => {
  const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };
  const stamp = () => new Date().toISOString();
  let next = 1;
  const make = (fields) => ({
    status: "applied", url: null, notes: "", salary: "", bonus: "", experience: "",
    closes_on: null, location: "", work_mode: null, job_type: "", skills: [],
    followed_up: false, deadline_on: null,
    ...fields, id: `demo-${next++}`, created_at: stamp(), updated_at: stamp(),
  });

  // Made-up companies and roles.
  const store = [
    make({ company: "Northwind Cloud", role: "Graduate Cloud Engineer", status: "interviewing",
      applied_on: day(-26), salary: "£34,000 - £38,000 a year", bonus: "5% annual", location: "Reading",
      work_mode: "hybrid", job_type: "Graduate scheme", skills: ["AWS", "Terraform", "Python"],
      notes: "Second interview booked. Brush up on VPC design." }),
    make({ company: "Brightline Energy", role: "Junior Platform Engineer", status: "online_assessment",
      applied_on: day(-9), closes_on: day(4), salary: "£32,000", location: "London", work_mode: "hybrid",
      job_type: "Full time", skills: ["Kubernetes", "Go", "CI/CD"], deadline_on: day(2),
      notes: "Online test link in email, due in two days." }),
    make({ company: "Harbour Analytics", role: "Software Engineer, Graduate", status: "applied",
      applied_on: day(-18), salary: "£36,000", location: "Bristol", work_mode: "onsite",
      job_type: "Graduate scheme", skills: ["Java", "Spring", "SQL"] }),
    make({ company: "Fernway Bank", role: "Technology Graduate Programme", status: "assessment_centre",
      applied_on: day(-40), salary: "£38,500 a year", bonus: "Up to 10%", location: "Edinburgh",
      work_mode: "hybrid", job_type: "Graduate scheme", skills: ["Java", "AWS"], followed_up: true }),
    make({ company: "Pebble Health", role: "Graduate DevOps Engineer", status: "applied",
      applied_on: day(-3), closes_on: day(6), salary: "£30,000 - £33,000", location: "Remote, UK",
      work_mode: "remote", job_type: "Full time", skills: ["Docker", "GitHub Actions", "Azure"] }),
    make({ company: "Quarry Games", role: "Junior Backend Developer", status: "rejected",
      applied_on: day(-52), salary: "£29,000", location: "Guildford", work_mode: "onsite",
      skills: ["C#", ".NET"] }),
  ];

  // What auto-fill would pull out of the example link in the paste box.
  const EXAMPLE_AD = {
    company: "Kestrel Systems", role: "Graduate Site Reliability Engineer", salary: "£35,000 a year",
    bonus: "Annual bonus", location: "Manchester", work_mode: "hybrid", job_type: "Graduate scheme",
    closes_on: day(21), experience: "A degree in Computer Science or similar. Some cloud or Linux experience, such as a placement.",
    skills: ["AWS", "Linux", "Terraform", "Python", "Monitoring"],
    url: "https://jobs.example.com/kestrel/graduate-sre",
  };

  const json = (body, status = 200) =>
    new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clean = (data) => {
    const out = { ...data };
    delete out.id; delete out.created_at; delete out.updated_at;
    return out;
  };

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, options = {}) => {
    const url = new URL(typeof input === "string" ? input : input.url, location.href);
    if (!url.pathname.startsWith("/demo-api")) return realFetch(input, options);
    const path = url.pathname.slice("/demo-api".length);
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    await wait(120);

    if (path === "/applications" && method === "GET") return json(structuredClone(store));
    if (path === "/applications" && method === "POST") {
      const app = make(clean(body));
      store.push(app);
      return json(app, 201);
    }
    const match = path.match(/^\/applications\/(.+)$/);
    if (match) {
      const i = store.findIndex((a) => a.id === match[1]);
      if (i < 0) return json({ detail: "Application not found" }, 404);
      if (method === "DELETE") { store.splice(i, 1); return json(null, 204); }
      if (method === "PUT") {
        store[i] = { ...store[i], ...clean(body), updated_at: stamp() };
        return json(structuredClone(store[i]));
      }
      return json(structuredClone(store[i]));
    }
    if (path === "/extract" && method === "POST") {
      await wait(1100); // roughly how long the real call to Bedrock takes
      return json(EXAMPLE_AD);
    }
    return json({ detail: "Not found" }, 404);
  };

  // Start the paste box with an example link, so Auto-fill has something to read.
  document.addEventListener("DOMContentLoaded", () => {
    const paste = document.getElementById("job-paste");
    if (paste && !paste.value) paste.defaultValue = paste.value = EXAMPLE_AD.url;
  });
})();
