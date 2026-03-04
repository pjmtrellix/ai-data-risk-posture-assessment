## **AI Data Risk Posture Assessment**

For each question, select the option that best describes your organization's current state.

### **Section 1: Policy**

**1\. Does your organization have a formal Acceptable Use Policy (AUP) specifically for Generative AI?**

- [ ] **A)** No formal policy exists; usage is at the employee's discretion.
- [ ] **B)** We have a general data handling policy, and have added some AI language.
- [ ] **C)** Yes, a dedicated AI policy defines authorized tools and prohibited data types.

**2\. How are you addressing emerging global AI regulations (e.g., EU AI Act, local mandates)?**

- [ ] **A)** We haven't yet evaluated how these regulations apply to us.
- [ ] **B)** We are tracking them, but haven't updated our internal controls.
- [ ] **C)** Our policies are proactively mapped to current and emerging regulatory requirements.

**3\. Does your organization have policies for how AI tools and agents interact with internal databases that contain sensitive information, including “read/write” access permissions?**

- [ ] **A)** No; there are no specific rules regarding which databases AI can or cannot touch.
- [ ] **B)** We have general data access rules, but they haven't been updated for AI-driven queries or agents.
- [ ] **C)** Yes; we have a "Strict-Allow" list and explicit blacklists for sensitive data repositories.

**Section 2: Training**

**4\. How often is AI-specific risk training provided to your workforce?**

- [ ] **A)** We have not conducted an AI-specific risk training yet.
- [ ] **B)** Once a year, as part of general security awareness.
- [ ] **C)** Regularly, with updates as new AI capabilities and risks emerge.

**5\. Would you describe the leadership and staff at your organization as advocates for safe AI adoption who model best practices?**

* **A)** No; most see AI as a "magic box" without understanding data privacy risks.
* **B)** Not really; there is some awareness, but unsanctioned AI use is likely high.
* **C)** Absolutely; our team understands acceptable use and the risks of inputting confidential information into AI models.

**6\. Do you use "in-the-moment" training (e.g., real-time alerts when a user tries to upload or paste sensitive data into an AI tool)?**

* **A)** No, we have no way of intercepting these actions.
* **B)** We rely on post-incident reviews or periodic audits.
* **C)** Yes, we provide real-time feedback/blocking to reinforce policy.

**Section 3: Technology**

**7\. How does your organization manage web browsers used to access AI sites and applications with enterprise data?**

- [ ] **A)** Employees may use their preferred browser, including on personal devices, when handling enterprise data.
- [ ] **B)** Enterprise preferred browsers are suggested and pre-installed, but managed enterprise profiles are not strictly enforced.
- [ ] **C)** Enterprise-managed browser profiles are enforced, with integrated content inspection tools for data inspection. Non-managed browser access is disabled.

**8\. How do you prevent sensitive data (PII, PHI, or Intellectual Property) from being uploaded to public AI sites?**

- [ ] **A)** We rely entirely on employee judgement
- [ ] **B)** We block access to known AI sites entirely (limiting productivity).
- [ ] **C)** We use Data Loss Prevention (DLP) to monitor and block sensitive data in real-time.

**9\. Can your team see in real-time when sensitive data is shared with URL-based AI tools across your environment and take immediate action from a central location?**

- [ ] **A)** No; we manually correlate from different tools and platforms.
- [ ] **B)** We can get reporting on past events and trends.
- [ ] **C)** Yes, we have a unified view of potential AI data exfiltration events and can take immediate action from that view.

**10\. Can you detect and automate action if an AI tool is making bulk transfers or unauthorized queries to a sensitive database?**

- [ ] **A)** No; we don’t have any activity monitoring capabilities associated with our databases
- [ ] **B)** We see the activity and create an alert, but have no way to terminate the session.
- [ ] **C)** Yes; we have comprehensive database activity monitoring and create rules to terminate sessions automatically for suspicious activity

### **Ungated: Scoring & Risk Posture**

Assign points based on the selection for each question and total
Show the submitter the Risk Posture result (Low, Medium, or High), plus the Assessment Text:

* **Answer A:** 10 Points, **Answer B:** 5 Points, **Answer C:** 1 Point each

| Total Score | Risk Posture | Assessment  |
| :---- | :---- | :---- |
| **80 – 100** | **High** | Exposed \- AI governance is in the early stages. Current controls provide limited visibility into AI data risk interactions and "Shadow AI" usage, leaving the organization's sensitive information at risk of data leakage. |
| **40 – 79** | **Medium** | Inconsistent \- The organization has some AI data risk controls in place, but gaps exist that can lead to compromise and data breaches. |
| **10 – 39** | **Low** | Optimized \- A mature framework is in place. Policy, training, and technology work together to provide strong visibility and control, allowing the organization to safely maximize AI productivity while protecting sensitive data. |